/// Podešavanja su obična struktura sa javnim poljima.
pub struct Options<'a> {
    pub method: &'a str,
    pub timeout: u32,
    pub retries: u32,
    pub body: Option<&'a str>,
}

impl Default for Options<'_> {
    /// Vrednosti za sve što pozivalac ne navede.
    fn default() -> Self {
        Options {
            method: "GET",
            timeout: 10,
            retries: 0,
            body: None,
        }
    }
}

/// Obavezna adresa je zaseban argument, a ostalo stiže u strukturi.
pub fn request(url: &str, options: &Options) -> String {
    let body = if options.body.is_some() { "da" } else { "ne" };
    format!(
        "{} {}, čeka {} s, ponavljanja: {}, telo: {}",
        options.method, url, options.timeout, options.retries, body
    )
}

/// Primer poziva: imena stoje uz vrednosti, a ostatak je podrazumevan.
pub fn send_report(url: &str, csv: &str) -> String {
    let options = Options {
        method: "POST",
        body: Some(csv),
        ..Options::default()
    };
    request(url, &options)
}
