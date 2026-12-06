use serde::{Deserialize, Serialize};
use lumina_types::error::LauncherResult;
use std::fs;
use tauri::{AppHandle, Manager};
use tauri_plugin_http::reqwest;

use crate::resource::helpers::misc::get_download_api;
use crate::resource::models::{GameClientResourceInfo, ResourceError, ResourceType, SourceType};

#[derive(Serialize, Deserialize, Default)]
struct VersionManifest {
  pub latest: LatestVersion,
  pub versions: Vec<GameResource>,
}

#[derive(Debug, PartialEq, Eq, Clone, Deserialize, Serialize, Default)]
#[serde(rename_all = "camelCase")]
struct GameResource {
  pub id: String,
  #[serde(rename = "type")]
  pub game_type: String,
  pub release_time: String,
  pub time: String,
  pub url: String,
}

#[derive(Serialize, Deserialize, Default)]
struct LatestVersion {
  pub release: String,
  pub snapshot: String,
}

pub async fn get_game_version_manifest(
  app: &AppHandle,
  priority_list: &[SourceType],
) -> LauncherResult<Vec<GameClientResourceInfo>> {
  let client = app.state::<reqwest::Client>();

  let mut ordered_sources = priority_list.to_vec();
  for fallback in [SourceType::BMCLAPIMirror, SourceType::Official] {
    if !ordered_sources.contains(&fallback) {
      ordered_sources.push(fallback);
    }
  }

  if let Ok(list) = crate::resource::helpers::race::race_staggered(
    &ordered_sources,
    std::time::Duration::from_secs(3),
    |source_type| {
      let client = client.clone();
      async move {
        for resource_type in [ResourceType::VersionManifestV2, ResourceType::VersionManifest] {
          let Ok(url) = get_download_api(source_type, resource_type) else {
            continue;
          };
          let response = match client.get(url.clone()).send().await {
            Ok(resp) if resp.status().is_success() => resp,
            _ => continue,
          };
          if let Ok(manifest) = response.json::<VersionManifest>().await {
            return Ok(manifest);
          }
        }
        Err(ResourceError::NetworkError.into())
      }
    },
  )
  .await
  {
    save_version_list_to_cache(app, &list.versions);
    save_manifest_to_cache(app, &list);
    return Ok(map_manifest_to_game_info(list));
  }

  if let Some(cached) = load_manifest_from_cache(app) {
    log::warn!("All version manifest sources failed; using cached manifest.");
    return Ok(map_manifest_to_game_info(cached));
  }

  Err(ResourceError::NetworkError.into())
}

fn map_manifest_to_game_info(manifest: VersionManifest) -> Vec<GameClientResourceInfo> {
  manifest
    .versions
    .into_iter()
    .map(|info| {
      let april_fool =
        info.release_time.contains("04-01") && semver::Version::parse(&info.id).is_err();
      GameClientResourceInfo {
        id: info.id,
        game_type: if april_fool {
          "april_fools".to_string()
        } else {
          info.game_type
        },
        release_time: info.release_time,
        url: info.url,
      }
    })
    .collect()
}

fn save_manifest_to_cache(app: &AppHandle, manifest: &VersionManifest) {
  let Some(cache_dir) = app.path().app_cache_dir().ok() else {
    return;
  };
  if !cache_dir.exists() && fs::create_dir_all(&cache_dir).is_err() {
    return;
  }
  if let Ok(json) = serde_json::to_string(manifest) {
    let _ = fs::write(cache_dir.join("version_manifest_cache.json"), json);
  }
}

fn load_manifest_from_cache(app: &AppHandle) -> Option<VersionManifest> {
  let cache_dir = app.path().app_cache_dir().ok()?;
  let raw = fs::read_to_string(cache_dir.join("version_manifest_cache.json")).ok()?;
  serde_json::from_str(&raw).ok()
}

fn save_version_list_to_cache(app: &AppHandle, versions: &[GameResource]) {
  let cache_dir = match app.path().app_cache_dir().ok() {
    Some(dir) => dir,
    None => return,
  };

  if !cache_dir.exists() && fs::create_dir_all(&cache_dir).is_err() {
    return;
  }

  let file_path = cache_dir.join("game_versions.txt");
  let mut ids: Vec<String> = versions.iter().map(|v| v.id.clone()).collect();
  ids.reverse(); // reverse order

  let content = ids.join("\n");
  let _ = fs::write(file_path, content);
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn parses_manifest_with_unknown_fields() {
    let sample = r#"{
      "latest": { "release": "1.21.4", "snapshot": "25w02a" },
      "versions": [
        {
          "id": "1.21.4",
          "type": "release",
          "url": "https://piston-meta.mojang.com/v1/packages/abc/1.21.4.json",
          "time": "2024-12-03T10:12:57+00:00",
          "releaseTime": "2024-12-03T10:00:00+00:00",
          "sha1": "deadbeef",
          "complianceLevel": 1,
          "extraUnknownField": true
        }
      ]
    }"#;
    let parsed: VersionManifest = serde_json::from_str(sample).expect("manifest should parse");
    assert_eq!(parsed.latest.release, "1.21.4");
    assert_eq!(parsed.versions.len(), 1);
    assert_eq!(parsed.versions[0].id, "1.21.4");
  }
}
