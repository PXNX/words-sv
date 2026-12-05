pub const TOP_LIMIT: i64 = 10;

#[derive(Debug, Clone)]
pub struct GameDef {
    pub id: &'static str,
    pub de: &'static str,
    pub en: &'static str,
    pub de_about: &'static str,
    pub en_about: &'static str,
}

pub const GAMES: &[GameDef] = &[
    GameDef {
        id: "wordle",
        de: "Wordle",
        en: "Wordle",
        de_about: "Errate das Wort in sechs Versuchen. Je weniger Versuche, desto höher in der Bestenliste.",
        en_about: "Guess the word in six tries. The fewer tries, the higher on the leaderboard.",
    },
    GameDef {
        id: "hangman",
        de: "Galgenmännchen",
        en: "Hangman",
        de_about: "Finde das Wort Buchstabe für Buchstabe, bevor die Zeichnung fertig ist.",
        en_about: "Find the word letter by letter before the drawing is done.",
    },
    GameDef {
        id: "vocab",
        de: "Wortquiz",
        en: "Word quiz",
        de_about: "Wähle die richtige Bedeutung. Deine längste Serie ist deine Punktzahl.",
        en_about: "Pick the right meaning. Your longest run of right answers is your score.",
    },
    GameDef {
        id: "scribble",
        de: "Scribble",
        en: "Scribble",
        de_about: "Reihum zeichnet einer ein Wort, die anderen raten. Wer zuerst richtig rät, punktet.",
        en_about: "Take turns: one draws a word, the others guess. The first right guess scores.",
    },
];

pub fn find_game(game_id: &str) -> Option<&'static GameDef> {
    let needle = game_id.to_lowercase();
    GAMES.iter().find(|g| g.id == needle)
}

pub fn game_name(game_id: &str, lang: &str) -> String {
    match find_game(game_id) {
        Some(g) => if lang == "de" { g.de.to_string() } else { g.en.to_string() },
        None => game_id.to_string(),
    }
}

pub fn game_about(game_id: &str, lang: &str) -> String {
    match find_game(game_id) {
        Some(g) => if lang == "de" { g.de_about.to_string() } else { g.en_about.to_string() },
        None => String::new(),
    }
}

pub fn matching_games(query: &str, lang: &str) -> Vec<&'static GameDef> {
    let wanted = query.trim().to_lowercase();
    if wanted.is_empty() || matches!(wanted.as_str(), "games" | "game" | "spiele" | "spiel") {
        return GAMES.iter().collect();
    }
    GAMES
        .iter()
        .filter(|g| {
            wanted.contains(g.id)
                || g.id.contains(&wanted)
                || game_name(g.id, lang).to_lowercase().contains(&wanted)
                || g.en.to_lowercase().contains(&wanted)
        })
        .collect()
}

pub fn escape_html(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
}

#[derive(Debug, Clone)]
pub struct ScoreEntry {
    pub position: i64,
    pub first_name: String,
    pub score: i64,
}

pub fn format_top(name: &str, scores: &[ScoreEntry], limit: i64) -> String {
    let mut lines = vec![format!("<b>{}</b>", escape_html(name))];
    for entry in scores.iter().take(limit as usize) {
        let medal = match entry.position {
            1 => "🥇".to_string(),
            2 => "🥈".to_string(),
            3 => "🥉".to_string(),
            p => format!("{p}."),
        };
        let name = if entry.first_name.is_empty() { "–".to_string() } else { escape_html(&entry.first_name) };
        lines.push(format!("{} {} – {}", medal, name, entry.score));
    }
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn find_game_case_insensitive() {
        assert_eq!(find_game("WORDLE").unwrap().id, "wordle");
        assert!(find_game("nope").is_none());
    }

    #[test]
    fn matching_games_defaults() {
        assert_eq!(matching_games("", "de").len(), 4);
        assert_eq!(matching_games("spiele", "de").len(), 4);
        assert_eq!(matching_games("wordle", "en").len(), 1);
    }

    #[test]
    fn format_top_basic() {
        let scores = vec![
            ScoreEntry { position: 1, first_name: "Anna".into(), score: 600 },
            ScoreEntry { position: 2, first_name: "Bob".into(), score: 500 },
            ScoreEntry { position: 4, first_name: "Zoe".into(), score: 100 },
        ];
        let out = format_top("Wordle", &scores, 10);
        assert!(out.contains("🥇 Anna – 600"));
        assert!(out.contains("🥈 Bob – 500"));
        assert!(out.contains("4. Zoe – 100"));
    }
}
