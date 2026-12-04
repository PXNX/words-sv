use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CutRequest {
    pub value: String,
    pub units: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct BridgePayload {
    pub kind: String,
    pub code: String,
}

pub fn is_bridge_payload(payload: &str) -> bool {
    parse_bridge_payload(payload).is_some()
}

pub fn parse_bridge_payload(payload: &str) -> Option<BridgePayload> {
    let mut chars = payload.chars();
    let first = chars.next()?;
    if !matches!(first, 'r' | 'i' | 'l' | 'g') {
        return None;
    }
    if chars.next()? != '_' {
        return None;
    }
    let rest: String = chars.collect();
    let len = rest.chars().count();
    if !(8..=40).contains(&len) {
        return None;
    }
    if !rest.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') {
        return None;
    }
    Some(BridgePayload { kind: first.to_string(), code: rest })
}

/// Cuts `value` to at most `units` UTF-16 code units, matching the python bot behavior.
pub fn cut_utf16(value: &str, units: usize) -> String {
    let mut kept = String::new();
    let mut used = 0usize;
    for ch in value.chars() {
        let w = if (ch as u32) > 0xFFFF { 2 } else { 1 };
        if used + w > units {
            break;
        }
        used += w;
        kept.push(ch);
    }
    kept
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bridge_payload_validation() {
        assert!(is_bridge_payload("r_abcdefgh"));
        assert!(is_bridge_payload("l_ABCDEFGH_1234"));
        assert!(!is_bridge_payload("x_abcdefgh"));
        assert!(!is_bridge_payload("r_short"));
        assert!(!is_bridge_payload("r_abc defgh"));
    }

    #[test]
    fn parse_bridge_payload_extracts_kind_and_code() {
        let p = parse_bridge_payload("g_ABCdef12_-34").unwrap();
        assert_eq!(p.kind, "g");
        assert_eq!(p.code, "ABCdef12_-34");
        assert!(parse_bridge_payload("bad").is_none());
    }

    #[test]
    fn cut_utf16_handles_emoji() {
        assert_eq!(cut_utf16("hello", 3), "hel");
        assert_eq!(cut_utf16("a😀b", 2), "a");
        assert_eq!(cut_utf16("a😀b", 3), "a😀");
    }

    #[test]
    fn cut_utf16_limits() {
        assert_eq!(cut_utf16("abcdef", 4), "abcd");
        // emoji takes 2 UTF-16 units
        assert_eq!(cut_utf16("😀😀", 2), "😀");
        assert_eq!(cut_utf16("😀😀", 3), "😀");
        assert_eq!(cut_utf16("😀😀", 4), "😀😀");
    }
}
