use std::fmt;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
pub struct Config {
    pub port: u16,
    pub workers: u16,
}

/// Sve što može da pođe naopako, sa ključem kod kog se desilo.
#[derive(Debug, PartialEq)]
pub enum ConfigError {
    Missing(&'static str),
    NotNumber(&'static str, ParseIntError),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ConfigError::Missing(key) => write!(f, "nedostaje {key}"),
            ConfigError::NotNumber(key, _) => write!(f, "{key} nije broj"),
        }
    }
}

impl std::error::Error for ConfigError {}

/// Vrednost uz ključ, ili tačan razlog zašto je nema.
fn field(text: &str, key: &'static str) -> Result<u16, ConfigError> {
    let mut all = text.split(',').filter_map(|p| p.trim().split_once('='));
    let (_, value) = all
        .find(|(name, _)| *name == key)
        // Option postaje Result, pa upitnik ima šta da vrati.
        .ok_or(ConfigError::Missing(key))?;
    value.parse().map_err(|e| ConfigError::NotNumber(key, e))
}

pub fn parse(text: &str) -> Result<Config, ConfigError> {
    // Prva greška prekida i ostala polja se ne čitaju.
    let port = field(text, "port")?;
    let workers = field(text, "workers")?;
    Ok(Config { port, workers })
}
