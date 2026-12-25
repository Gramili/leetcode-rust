/// Najviše znakova koje dodatak „skrati“ ostavlja.
pub const LIMIT: usize = 30;

/// Priprema poruke za slanje. Uključeni dodaci su imena iz podešavanja.
pub fn send(text: &str, installed: &[&str]) -> String {
    let mut text = text.to_string();
    // Rade se redom kojim ih je neko upisao u podešavanja.
    for name in installed {
        match *name {
            "potpis" => text.push_str(" - Salon Iva"),
            "skrati" => text = text.chars().take(LIMIT).collect(),
            "sat" => text = full_hour(&text),
            // Nepoznato ime prođe bez ikakvog traga.
            _ => {}
        }
    }
    text
}

/// „u 10“ postaje „u 10:00“.
fn full_hour(text: &str) -> String {
    let Some((head, hour)) = text.rsplit_once(" u ") else {
        return text.to_string();
    };
    let hour: u32 = hour.parse().expect("iza „u“ stoji broj");
    format!("{head} u {hour}:00")
}
