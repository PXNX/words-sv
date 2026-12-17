use serde::Serialize;
use std::path::Path;

#[derive(Debug, Serialize)]
pub struct VersionInfo {
    pub version: Option<String>,
}

pub fn find_version(start: Option<&Path>, env: Option<&str>) -> Option<String> {
    if let Some(v) = env.map(str::trim).filter(|v| !v.is_empty()) {
        return Some(v.trim_start_matches('v').to_string());
    }
    let here = match start {
        Some(p) => p.to_path_buf(),
        None => std::env::current_dir().ok()?,
    };
    let here = if here.is_file() {
        here
    } else {
        here.join("dummy")
    };
    for folder in here.ancestors().skip(1) {
        let package = folder.join("package.json");
        if package.is_file() {
            let text = std::fs::read_to_string(&package).ok()?;
            let json: serde_json::Value = serde_json::from_str(&text).ok()?;
            let version = json.get("version")?.as_str()?;
            if !version.is_empty() {
                return Some(version.to_string());
            }
        }
    }
    // also check cwd directly
    let cwd = std::env::current_dir().ok()?;
    let package = cwd.join("package.json");
    if package.is_file() {
        let text = std::fs::read_to_string(&package).ok()?;
        let json: serde_json::Value = serde_json::from_str(&text).ok()?;
        let version = json.get("version")?.as_str()?;
        if !version.is_empty() {
            return Some(version.to_string());
        }
    }
    None
}

#[allow(dead_code)]
pub fn find_version_from(start: &Path) -> Option<String> {
    let env = std::env::var("APP_VERSION").ok();
    find_version(Some(start), env.as_deref())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn env_wins() {
        let v = find_version(None, Some("v1.2.3"));
        assert_eq!(v.as_deref(), Some("1.2.3"));
    }

    #[test]
    fn reads_package_json() {
        let dir = std::env::temp_dir().join(format!("wc-ver-{}", std::process::id()));
        let _ = fs::create_dir_all(&dir);
        fs::write(dir.join("package.json"), r#"{"version":"9.9.9"}"#).unwrap();
        let v = find_version(Some(&dir.join("x.txt")), Some(""));
        assert_eq!(v.as_deref(), Some("9.9.9"));
        let _ = fs::remove_dir_all(&dir);
    }
}
