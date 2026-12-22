/// Zahtev ka serveru: adresa i četiri podešavanja.
pub struct Request {
    pub url: String,
    pub method: String,
    pub timeout: u32,
    pub retries: u32,
    pub body: Option<String>,
}

impl Request {
    /// Sve vrednosti odjednom, po redosledu.
    pub fn new(
        url: &str,          // 1. mesto
        method: &str,       // 2. mesto
        timeout: u32,       // 3. mesto
        retries: u32,       // 4. mesto
        body: Option<&str>, // 5. mesto
    ) -> Request {
        Request {
            url: url.to_string(),
            method: method.to_string(),
            timeout,
            retries,
            body: body.map(str::to_string),
        }
    }

    pub fn describe(&self) -> String {
        let body = if self.body.is_some() { "da" } else { "ne" };
        format!(
            "{} {}, čeka {} s, ponavljanja: {}, telo: {}",
            self.method, self.url, self.timeout, self.retries, body
        )
    }
}

/// Pozivalac u drugom fajlu. Redosled argumenata je napisan po sećanju,
/// a oba broja su `u32`, pa prevodilac nema šta da prijavi.
pub fn send_report(
    url: &str,
    method: &str,
    seconds: u32,
    tries: u32,
    body: Option<&str>,
) -> String {
    Request::new(url, method, tries, seconds, body).describe()
}
