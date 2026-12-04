use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CutRequest {
    pub value: String,
    pub units: usize,
}

pub fn is_bridge_payload(payload: &str) -> bool {
    let bytes = payload.as_bytes();
    if bytes.len() < 10 || bytes.len() > 42 {
        // r_ + 8..40 = 10..42 chars minmax? actually payload like r_<code> where code 8-40
        // python: ^[rilg]_[A-Za-z0-9_-]{8,40}$
    }
    let mut chars = payload.chars();
    let Some(first) = chars.next() else { return false };
    if !matches!(first, 'r' | 'i' | 'l' | 'g') {
        return false;
    }
    if chars.next() != Some('_') {
        return false;
    }
    let rest: String = chars.collect();
    let len = rest.chars().count();
    (8..=40).contains(&len) && rest.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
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
