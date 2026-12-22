/// Sve što sme da se izostavi, sa imenom uz svaku vrednost.
#[derive(Debug, Clone, PartialEq)]
pub struct Options {
    pub timeout: u32,
    pub tls: bool,
    pub compress: bool,
    pub retries: u32,
}

impl Default for Options {
    /// Piše se rukom: `derive` bi dao 0 sekundi i isključen tls.
    fn default() -> Self {
        Options {
            timeout: 10,
            tls: true,
            compress: false,
            retries: 0,
        }
    }
}

/// Obavezan podatak ostaje argument, a podešavanja su jedna vrednost.
pub fn connect(host: &str, options: &Options) -> String {
    // Rastavljanje bez `..`: novo polje ovde ne može da se zaboravi.
    let Options {
        timeout,
        tls,
        compress,
        retries,
    } = options;
    format!(
        "{host}: tls {tls}, compress {compress}, \
         timeout {timeout}, retries {retries}"
    )
}

/// Navodi se samo ono što odstupa, bilo kojim redom.
pub fn open_database() -> String {
    let options = Options {
        retries: 3,
        timeout: 30,
        ..Options::default()
    };
    connect("db.local", &options)
}
