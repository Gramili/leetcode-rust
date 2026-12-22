/// Ista podešavanja, ali u biblioteci koju koriste drugi paketi.
#[derive(Debug, Clone, PartialEq)]
#[non_exhaustive]
pub struct Options {
    pub timeout: u32,
    pub tls: bool,
    pub compress: bool,
    pub retries: u32,
}

impl Default for Options {
    fn default() -> Self {
        // U svom paketu oznaka ne smeta: ovde se piše kao i pre.
        Options {
            timeout: 10,
            tls: true,
            compress: false,
            retries: 0,
        }
    }
}

pub fn connect(host: &str, options: &Options) -> String {
    format!(
        "{host}: tls {}, compress {}, timeout {}, retries {}",
        options.tls, options.compress, options.timeout, options.retries
    )
}

/// Oblik koji sme i tuđ paket: podrazumevana vrednost, pa izmene.
// U istom paketu Clippy traži dve tačke; iz drugog ih ne predlaže.
#[allow(clippy::field_reassign_with_default)]
pub fn open_database() -> String {
    let mut options = Options::default();
    options.timeout = 30;
    options.retries = 3;
    connect("db.local", &options)
}
