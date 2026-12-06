use std::future::Future;
use std::time::Duration;

use lumina_types::error::{LauncherError, LauncherResult};

use crate::resource::models::{ResourceError, SourceType};

/// Staggered concurrent source racer inspired by PCL2's `DlSourceLoader`:
/// - Launches the primary source immediately.
/// - If it fails early OR does not finish within `stagger`, spawns the secondary source concurrently.
/// - Returns whichever succeeds first, dropping the slower future immediately.
pub async fn race_staggered<T, F, Fut>(
  sources: &[SourceType],
  stagger: Duration,
  fetch: F,
) -> LauncherResult<T>
where
  F: Fn(SourceType) -> Fut,
  Fut: Future<Output = LauncherResult<T>>,
{
  if sources.is_empty() {
    return Err(ResourceError::NetworkError.into());
  }
  if sources.len() == 1 {
    return fetch(sources[0]).await;
  }

  let primary_fut = fetch(sources[0]);
  tokio::pin!(primary_fut);

  match tokio::time::timeout(stagger, &mut primary_fut).await {
    Ok(Ok(val)) => return Ok(val),
    Ok(Err(primary_err)) => {
      // Primary failed early: fall through to remaining sources sequentially/staggered.
      let mut last_err = primary_err;
      for &src in &sources[1..] {
        match fetch(src).await {
          Ok(val) => return Ok(val),
          Err(e) => last_err = e,
        }
      }
      return Err(last_err);
    }
    Err(_) => {
      // Primary is still pending after `stagger`: race it against the secondary source!
      let secondary_fut = fetch(sources[1]);
      tokio::pin!(secondary_fut);

      let mut last_err: Option<LauncherError> = None;
      tokio::select! {
        res = &mut primary_fut => {
          match res {
            Ok(val) => return Ok(val),
            Err(e) => {
              last_err = Some(e);
              if let Ok(val) = secondary_fut.await {
                return Ok(val);
              }
            }
          }
        }
        res = &mut secondary_fut => {
          match res {
            Ok(val) => return Ok(val),
            Err(e) => {
              last_err = Some(e);
              if let Ok(val) = primary_fut.await {
                return Ok(val);
              }
            }
          }
        }
      }

      for &src in &sources[2..] {
        match fetch(src).await {
          Ok(val) => return Ok(val),
          Err(e) => last_err = Some(e),
        }
      }

      Err(last_err.unwrap_or_else(|| ResourceError::NetworkError.into()))
    }
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[tokio::test]
  async fn fast_primary_wins_without_waiting() {
    let sources = [SourceType::Official, SourceType::BMCLAPIMirror];
    let res = race_staggered(&sources, Duration::from_millis(80), |src| async move {
      match src {
        SourceType::Official => Ok("official"),
        SourceType::BMCLAPIMirror => {
          tokio::time::sleep(Duration::from_millis(200)).await;
          Ok("mirror")
        }
      }
    })
    .await
    .unwrap();
    assert_eq!(res, "official");
  }

  #[tokio::test]
  async fn stalled_primary_loses_to_fast_secondary() {
    let sources = [SourceType::Official, SourceType::BMCLAPIMirror];
    let res = race_staggered(&sources, Duration::from_millis(25), |src| async move {
      match src {
        SourceType::Official => {
          tokio::time::sleep(Duration::from_millis(250)).await;
          Ok("official")
        }
        SourceType::BMCLAPIMirror => Ok("mirror"),
      }
    })
    .await
    .unwrap();
    assert_eq!(res, "mirror");
  }

  #[tokio::test]
  async fn primary_error_triggers_secondary_immediately() {
    let sources = [SourceType::Official, SourceType::BMCLAPIMirror];
    let res = race_staggered(&sources, Duration::from_secs(5), |src| async move {
      match src {
        SourceType::Official => Err(ResourceError::NetworkError.into()),
        SourceType::BMCLAPIMirror => Ok("mirror"),
      }
    })
    .await
    .unwrap();
    assert_eq!(res, "mirror");
  }
}
