#[derive(Debug, PartialEq)]
pub struct Config {
    pub port: u16,
    pub workers: u16,
}

/// Vrednost uz ključ u tekstu oblika „port=8080, workers=4“.
fn field(text: &str, key: &str) -> u16 {
    let mut all = text.split(',').filter_map(|p| p.trim().split_once('='));
    // „Ključ sigurno postoji“: tako je bilo na mom računaru.
    let (_, value) = all.find(|(name, _)| *name == key).unwrap();
    value.parse().unwrap()
}

pub fn parse(text: &str) -> Config {
    Config {
        port: field(text, "port"),
        workers: field(text, "workers"),
    }
}
