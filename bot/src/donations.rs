pub const CURRENCY: &str = "XTR";
pub const TIERS: [i64; 5] = [25, 50, 100, 250, 500];
pub const CUSTOM_MIN: i64 = 500;
pub const CUSTOM_MAX: i64 = 10_000;
pub const PREFIX: &str = "donation";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Donation {
    pub amount: i64,
    pub user_id: i64,
}

pub fn valid_amount(amount: i64) -> bool {
    TIERS.contains(&amount) || (CUSTOM_MIN..=CUSTOM_MAX).contains(&amount)
}

pub fn build_payload(amount: i64, user_id: i64) -> Result<String, String> {
    if !valid_amount(amount) {
        return Err(format!("unsupported tier: {amount}"));
    }
    Ok(format!("{PREFIX}:{amount}:{user_id}"))
}

pub fn parse_payload(payload: &str) -> Option<Donation> {
    let parts: Vec<&str> = payload.split(':').collect();
    if parts.len() != 3 || parts[0] != PREFIX {
        return None;
    }
    if !parts[1].chars().all(|c| c.is_ascii_digit())
        || !parts[2].chars().all(|c| c.is_ascii_digit())
    {
        return None;
    }
    let amount: i64 = parts[1].parse().ok()?;
    let user_id: i64 = parts[2].parse().ok()?;
    if !valid_amount(amount) {
        return None;
    }
    Some(Donation { amount, user_id })
}

pub fn check_checkout(
    payload: &str,
    currency: &str,
    total_amount: i64,
    from_user_id: i64,
) -> Option<&'static str> {
    let donation = match parse_payload(payload) {
        Some(d) => d,
        None => return Some("unknown_payload"),
    };
    if currency != CURRENCY {
        return Some("wrong_currency");
    }
    if total_amount != donation.amount {
        return Some("wrong_amount");
    }
    // User 0: an invoice link the app made before signing in, which anyone may pay.
    if donation.user_id != 0 && from_user_id != donation.user_id {
        return Some("wrong_user");
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn payload_round_trip() {
        let payload = build_payload(50, 42).unwrap();
        assert_eq!(payload, "donation:50:42");
        assert_eq!(
            parse_payload(&payload),
            Some(Donation {
                amount: 50,
                user_id: 42
            })
        );
    }

    #[test]
    fn unknown_tier_is_rejected() {
        assert!(build_payload(7, 42).is_err());
        assert_eq!(parse_payload("donation:7:42"), None);
    }

    #[test]
    fn foreign_payloads_are_ignored() {
        for payload in [
            "",
            "donation",
            "donation:50",
            "gift:50:42",
            "donation:x:42",
            "donation:50:-1",
        ] {
            assert_eq!(parse_payload(payload), None, "{payload}");
        }
    }

    #[test]
    fn custom_amounts_from_500() {
        assert_eq!(build_payload(750, 42).unwrap(), "donation:750:42");
        assert_eq!(
            parse_payload("donation:750:42"),
            Some(Donation {
                amount: 750,
                user_id: 42
            })
        );
        assert_eq!(parse_payload("donation:499:42"), None);
        assert_eq!(parse_payload("donation:10001:42"), None);
    }

    #[test]
    fn app_links_without_account_take_any_payer() {
        assert_eq!(check_checkout("donation:600:0", "XTR", 600, 99), None);
        assert_eq!(
            check_checkout("donation:600:0", "XTR", 500, 99),
            Some("wrong_amount")
        );
    }

    #[test]
    fn checkout_accepts_matching_payment() {
        assert_eq!(check_checkout("donation:100:42", "XTR", 100, 42), None);
    }

    #[test]
    fn checkout_rejects_mismatches() {
        let cases = vec![
            (("donation:100:42", "EUR", 100, 42), Some("wrong_currency")),
            (("donation:100:42", "XTR", 50, 42), Some("wrong_amount")),
            (("donation:100:42", "XTR", 100, 7), Some("wrong_user")),
            (("other", "XTR", 100, 42), Some("unknown_payload")),
        ];
        for ((payload, currency, total, user), reason) in cases {
            assert_eq!(check_checkout(payload, currency, total, user), reason);
        }
    }

    #[test]
    fn tiers_are_sorted_and_positive() {
        let mut sorted = TIERS.to_vec();
        sorted.sort();
        assert_eq!(TIERS.to_vec(), sorted);
        assert!(TIERS.iter().all(|a| *a > 0));
    }
}
