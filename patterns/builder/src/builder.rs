/// Product: gotov zahtev. Polja su privatna, pa postoji samo ako je
/// prošao kroz `build`.
#[derive(Debug)]
pub struct Request {
    url: String,
    method: String,
    timeout: u32,
    retries: u32,
    body: Option<String>,
}

/// Šta može da ne valja u spisku podešavanja.
#[derive(Debug, PartialEq)]
pub enum BuildError {
    ZeroTimeout,
    BodyWithGet,
}

/// Builder: ista podešavanja, ali još uvek smeju da se menjaju.
pub struct RequestBuilder {
    url: String,
    method: String,
    timeout: u32,
    retries: u32,
    body: Option<String>,
}

impl Request {
    /// Obavezna adresa se traži odmah, a ostalo već ima vrednost.
    pub fn builder(url: &str) -> RequestBuilder {
        RequestBuilder {
            url: url.to_string(),
            method: "GET".to_string(),
            timeout: 10,
            retries: 0,
            body: None,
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

// Svaki korak uzme graditelja, izmeni jedno polje i vrati ga dalje.
impl RequestBuilder {
    pub fn method(mut self, method: &str) -> Self {
        self.method = method.to_string();
        self
    }

    pub fn timeout(mut self, seconds: u32) -> Self {
        self.timeout = seconds;
        self
    }

    pub fn retries(mut self, count: u32) -> Self {
        self.retries = count;
        self
    }

    pub fn body(mut self, body: &str) -> Self {
        self.body = Some(body.to_string());
        self
    }

    /// Jedino mesto koje vidi sva podešavanja zajedno, pa samo ono može
    /// da proveri da li se međusobno slažu.
    pub fn build(self) -> Result<Request, BuildError> {
        if self.timeout == 0 {
            return Err(BuildError::ZeroTimeout);
        }
        if self.method == "GET" && self.body.is_some() {
            return Err(BuildError::BodyWithGet);
        }
        Ok(Request {
            url: self.url,
            method: self.method,
            timeout: self.timeout,
            retries: self.retries,
            body: self.body,
        })
    }
}
