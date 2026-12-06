use serde::{Deserialize, Serialize};
use serde_json::Value;
use lumina_types::error::LauncherResult;
use tauri::{AppHandle, Manager};
use tauri_plugin_http::reqwest;

use crate::instance::models::misc::ModLoaderType;
use crate::resource::helpers::misc::get_download_api;
use crate::resource::models::{ModLoaderResourceInfo, ResourceError, ResourceType, SourceType};

#[derive(Serialize, Deserialize, Default)]
struct ForgeMetaItem {
  pub branch: Option<Value>,
  pub build: i64,
  pub files: Vec<ForgeFile>,
  pub mcversion: String,
  pub modified: String,
  pub version: String,
}

#[derive(Serialize, Deserialize, Default)]
pub struct ForgeFile {
  pub format: String,
  pub category: String,
  pub hash: String,
}

async fn fetch_forge_meta_bmcl(
  app: &AppHandle,
  game_version: &str,
) -> LauncherResult<Vec<ForgeMetaItem>> {
  let client = app.state::<reqwest::Client>();
  let url = get_download_api(SourceType::BMCLAPIMirror, ResourceType::ForgeMeta)?
    .join("minecraft/")?
    .join(game_version)?;
  match client.get(url).send().await {
    Ok(response) => {
      if response.status().is_success() {
        if let Ok(manifest) = response.json::<Vec<ForgeMetaItem>>().await {
          Ok(manifest)
        } else {
          Err(ResourceError::ParseError.into())
        }
      } else {
        Err(ResourceError::NetworkError.into())
      }
    }
    Err(_) => Err(ResourceError::NetworkError.into()),
  }
}

async fn get_forge_meta_by_game_version_bmcl(
  app: &AppHandle,
  game_version: &str,
) -> LauncherResult<Vec<ModLoaderResourceInfo>> {
  let mut manifest = fetch_forge_meta_bmcl(app, game_version).await?;
  manifest.sort_by_key(|b| std::cmp::Reverse(b.build));
  Ok(
    manifest
      .into_iter()
      .map(|info| ModLoaderResourceInfo {
        loader_type: ModLoaderType::Forge,
        version: info.version,
        description: info.modified,
        stable: None,
        branch: info.branch.and_then(|v| v.as_str().map(String::from)),
      })
      .collect(),
  )
}

pub async fn get_legacy_forge_file(
  app: &AppHandle,
  game_version: &str,
  loader_version: &str,
  branch: Option<&str>,
) -> Option<ForgeFile> {
  // An unavailable or incomplete mirror index must not block the standard installer URL.
  let manifest = fetch_forge_meta_bmcl(app, game_version).await.ok()?;
  let meta = manifest.into_iter().find(|meta| {
    let meta_branch = meta.branch.as_ref().and_then(Value::as_str);
    meta.version == loader_version && meta_branch.unwrap_or("") == branch.unwrap_or("")
  })?;
  if meta
    .files
    .iter()
    .any(|file| file.category == "installer" && file.format == "jar")
  {
    return None;
  }
  meta
    .files
    .into_iter()
    .filter(|file| file.format == "zip" && matches!(file.category.as_str(), "universal" | "client"))
    .min_by_key(|file| file.category != "universal")
}

async fn get_forge_meta_by_game_version_official(
  app: &AppHandle,
  game_version: &str,
) -> LauncherResult<Vec<ModLoaderResourceInfo>> {
  let client = app.state::<reqwest::Client>();
  let url = get_download_api(SourceType::Official, ResourceType::ForgeMeta)?;
  let response = client
    .get(url)
    .send()
    .await
    .map_err(|_| ResourceError::NetworkError)?;
  if !response.status().is_success() {
    return Err(ResourceError::NetworkError.into());
  }
  let xml = response
    .text()
    .await
    .map_err(|_| ResourceError::ParseError)?;

  let recommended_version = fetch_forge_recommended_version(client.inner(), game_version).await;
  Ok(parse_forge_maven_metadata_for_version(
    &xml,
    game_version,
    recommended_version.as_deref(),
  ))
}

async fn fetch_forge_recommended_version(
  client: &reqwest::Client,
  game_version: &str,
) -> Option<String> {
  let resp = client
    .get("https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json")
    .send()
    .await
    .ok()?;
  if !resp.status().is_success() {
    return None;
  }
  let json: Value = resp.json().await.ok()?;
  let key = format!("{}-recommended", game_version);
  json
    .get("promos")
    .and_then(|p| p.get(&key))
    .and_then(|v| v.as_str())
    .map(String::from)
}

fn parse_forge_maven_metadata_for_version(
  xml: &str,
  game_version: &str,
  recommended_version: Option<&str>,
) -> Vec<ModLoaderResourceInfo> {
  let prefix = format!("{}-", game_version);
  let mut items: Vec<(Vec<u32>, ModLoaderResourceInfo)> = Vec::new();
  let tag_re = regex::Regex::new(r"<version>([^<]+)</version>").unwrap();

  for cap in tag_re.captures_iter(xml) {
    let raw = cap[1].trim();
    let Some(rest) = raw.strip_prefix(&prefix) else {
      continue;
    };
    let (forge_ver, branch) = match rest.split_once('-') {
      Some((v, b)) => (v, Some(b.to_string())),
      None => (rest, None),
    };
    if forge_ver.is_empty() {
      continue;
    }
    let sort_key: Vec<u32> = forge_ver
      .split('.')
      .map(|part| part.parse::<u32>().unwrap_or(0))
      .collect();
    let stable = recommended_version.map(|rec| rec == forge_ver);
    items.push((
      sort_key,
      ModLoaderResourceInfo {
        loader_type: ModLoaderType::Forge,
        version: forge_ver.to_string(),
        description: String::new(),
        stable,
        branch,
      },
    ));
  }

  items.sort_by(|a, b| b.0.cmp(&a.0));
  items.into_iter().map(|(_, info)| info).collect()
}

pub async fn get_forge_meta_by_game_version(
  app: &AppHandle,
  priority_list: &[SourceType],
  game_version: &str,
) -> LauncherResult<Vec<ModLoaderResourceInfo>> {
  crate::resource::helpers::race::race_staggered(
    priority_list,
    std::time::Duration::from_secs(3),
    |source_type| async move {
      match source_type {
        SourceType::BMCLAPIMirror => get_forge_meta_by_game_version_bmcl(app, game_version).await,
        SourceType::Official => get_forge_meta_by_game_version_official(app, game_version).await,
      }
    },
  )
  .await
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn parses_forge_maven_metadata_for_version() {
    let xml = r#"
      <metadata>
        <versioning>
          <versions>
            <version>1.20.1-47.1.0</version>
            <version>1.20.1-47.3.12</version>
            <version>1.20.1-47.2.0-pre</version>
            <version>1.21.4-54.0.26</version>
          </versions>
        </versioning>
      </metadata>
    "#;
    let res = parse_forge_maven_metadata_for_version(xml, "1.20.1", Some("47.3.12"));
    assert_eq!(res.len(), 3);
    assert_eq!(res[0].version, "47.3.12");
    assert_eq!(res[0].stable, Some(true));
    assert_eq!(res[1].version, "47.2.0");
    assert_eq!(res[1].branch.as_deref(), Some("pre"));
    assert_eq!(res[2].version, "47.1.0");

    let res21 = parse_forge_maven_metadata_for_version(xml, "1.21.4", None);
    assert_eq!(res21.len(), 1);
    assert_eq!(res21[0].version, "54.0.26");
  }
}
