use std::path::PathBuf;

pub fn find_version() -> Option<String> {
    if let Ok(v) = std::env::var("APP_VERSION") {
        let v = v.trim().trim_start_matches('v').to_string();
        if !v.is_empty() {
            return Some(v);
        }
    }
    let start = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|p| p.to_path_buf()))
        .unwrap_or_else(|| std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")));
    // Also try current dir and walking up from it (more reliable when run via cargo run)
    let mut candidates = vec![start];
    if let Ok(cwd) = std::env::current_dir() {
        candidates.push(cwd);
    }
    // Deduplicate by trying both; walk up from each
    for cand in candidates {
        let mut cur = Some(cand.as_path());
        while let Some(folder) = cur {
            let package = folder.join("package.json");
            if package.is_file() {
                if let Ok(text) = std::fs::read_to_string(&package) {
                    if let Ok(v) = serde_json::from_str::<serde_json::Value>(&text) {
                        if let Some(ver) = v.get("version").and_then(|x| x.as_str()) {
                            if !ver.is_empty() {
                                return Some(ver.to_string());
                            }
                        }
                    }
                }
                return None;
            }
            cur = folder.parent();
        }
    }
    None
}

pub fn app_version() -> Option<String> {
    find_version()
}
