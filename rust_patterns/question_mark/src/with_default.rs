#[derive(Debug, PartialEq)]
pub struct Config {
    pub port: u16,
    pub workers: u16,
}

/// Vrednost uz ključ, ili rezervna kad nešto nije u redu.
fn field(text: &str, key: &str, default: u16) -> u16 {
    let mut all = text.split(',').filter_map(|p| p.trim().split_once('='));
    let found = all.find(|(name, _)| *name == key);
    // Ista rezerva i kad ključa nema i kad je broj pogrešno napisan.
    found
        .and_then(|(_, value)| value.parse().ok())
        .unwrap_or(default)
}

pub fn parse(text: &str) -> Config {
    Config {
        port: field(text, "port", 80),
        workers: field(text, "workers", 1),
    }
}
