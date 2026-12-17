use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Game {
    pub id: String,
    pub de: String,
    pub en: String,
    pub de_about: String,
    pub en_about: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct TopScore {
    pub position: u32,
    pub first_name: String,
    pub score: i64,
}

pub fn games() -> Vec<Game> {
    vec![
        Game {
            id: "wordle".into(),
            de: "Wordle".into(),
            en: "Wordle".into(),
            de_about: "Errate das Wort in sechs Versuchen. Je weniger Versuche, desto höher in der Bestenliste.".into(),
            en_about: "Guess the word in six tries. The fewer tries, the higher on the leaderboard.".into(),
        },
        Game {
            id: "hangman".into(),
            de: "Galgenmännchen".into(),
            en: "Hangman".into(),
            de_about: "Finde das Wort Buchstabe für Buchstabe, bevor die Zeichnung fertig ist.".into(),
            en_about: "Find the word letter by letter before the drawing is done.".into(),
        },
        Game {
            id: "vocab".into(),
            de: "Wortquiz".into(),
            en: "Word quiz".into(),
            de_about: "Wähle die richtige Bedeutung. Deine längste Serie ist deine Punktzahl.".into(),
            en_about: "Pick the right meaning. Your longest run of right answers is your score.".into(),
        },
        Game {
            id: "scribble".into(),
            de: "Scribble".into(),
            en: "Scribble".into(),
            de_about: "Reihum zeichnet einer ein Wort, die anderen raten. Wer zuerst richtig rät, punktet.".into(),
            en_about: "Take turns: one draws a word, the others guess. The first right guess scores.".into(),
        },
    ]
}

pub fn find_game(id: &str) -> Option<Game> {
    let needle = id.trim().to_lowercase();
    if needle.is_empty() {
        return None;
    }
    games().into_iter().find(|g| g.id == needle)
}

pub fn game_name(id: &str, lang: &str) -> String {
    match find_game(id) {
        Some(g) if lang == "de" => g.de,
        Some(g) => g.en,
        None => id.to_string(),
    }
}

pub fn game_about(id: &str, lang: &str) -> String {
    match find_game(id) {
        Some(g) if lang == "de" => g.de_about,
        Some(g) => g.en_about,
        None => String::new(),
    }
}

pub fn matching_games(query: &str, lang: &str) -> Vec<Game> {
    let wanted = query.trim().to_lowercase();
    let all = games();
    if wanted.is_empty() || ["games", "game", "spiele", "spiel"].contains(&wanted.as_str()) {
        return all;
    }
    all.into_iter()
        .filter(|g| {
            wanted.contains(&g.id)
                || g.id.contains(&wanted)
                || game_name(&g.id, lang).to_lowercase().contains(&wanted)
                || g.en.to_lowercase().contains(&wanted)
        })
        .collect()
}

pub fn escape_html(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
}

pub fn format_top(name: &str, scores: &[TopScore], limit: usize) -> String {
    let mut lines = vec![format!("<b>{}</b>", escape_html(name))];
    for entry in scores.iter().take(limit) {
        let medal = match entry.position {
            1 => "🥇".to_string(),
            2 => "🥈".to_string(),
            3 => "🥉".to_string(),
            n => format!("{n}."),
        };
        let first = if entry.first_name.is_empty() {
            "–".to_string()
        } else {
            escape_html(&entry.first_name)
        };
        lines.push(format!("{} {} – {}", medal, first, entry.score));
    }
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn find_game_is_case_insensitive() {
        assert_eq!(find_game("Wordle").unwrap().id, "wordle");
        assert_eq!(find_game("  HANGMAN "), Some(games()[1].clone()));
        assert!(find_game("").is_none());
        assert!(find_game("nope").is_none());
    }

    #[test]
    fn game_name_and_about_fall_back() {
        assert_eq!(game_name("vocab", "de"), "Wortquiz");
        assert_eq!(game_name("vocab", "en"), "Word quiz");
        assert_eq!(game_name("missing", "de"), "missing");
        assert!(game_about("missing", "en").is_empty());
        assert!(game_about("scribble", "de").contains("zeichnet"));
    }

    #[test]
    fn matching_games_handles_queries() {
        assert_eq!(matching_games("", "de").len(), 4);
        assert_eq!(matching_games("spiele", "de").len(), 4);
        let w = matching_games("wordle", "de");
        assert_eq!(w.len(), 1);
        assert_eq!(w[0].id, "wordle");
        let de = matching_games("Galgen", "de");
        assert_eq!(de[0].id, "hangman");
    }

    #[test]
    fn format_top_escapes_and_limits() {
        let scores = vec![
            TopScore {
                position: 1,
                first_name: "A<&>".into(),
                score: 10,
            },
            TopScore {
                position: 2,
                first_name: "B".into(),
                score: 9,
            },
            TopScore {
                position: 3,
                first_name: "C".into(),
                score: 8,
            },
            TopScore {
                position: 4,
                first_name: "".into(),
                score: 7,
            },
        ];
        let out = format_top("Wordle", &scores, 3);
        assert!(out.contains("<b>Wordle</b>"));
        assert!(out.contains("🥇 A&lt;&amp;&gt; – 10"));
        assert!(!out.contains("4."));
    }
}
