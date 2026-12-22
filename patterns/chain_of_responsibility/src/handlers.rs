/// Zahtev: putanja, ime iz ključa i koliko je poziva već potrošeno.
pub struct Request<'a> {
    pub path: &'a str,
    pub key: &'a str,
    pub used: u32,
}

/// Odgovor: broj i ko ga je dao.
pub type Response = (u16, &'static str);

/// Handler: ili odgovori, ili zahtev preda sledećoj karici.
pub trait Handler {
    fn handle(&self, r: &Request) -> Response;
}

/// ConcreteHandler: propušta samo poznate ključeve.
pub struct Auth {
    pub keys: Vec<&'static str>,
    pub next: Box<dyn Handler>,
}

impl Handler for Auth {
    fn handle(&self, r: &Request) -> Response {
        if !self.keys.contains(&r.key) {
            return (401, "ključ");
        }
        // Ključ je u redu. Ko je sledeći, ova karika ne zna.
        let next = self.next.as_ref();
        next.handle(r)
    }
}

/// ConcreteHandler: zaustavlja onoga ko je potrošio svoje.
pub struct Quota {
    pub limit: u32,
    pub next: Box<dyn Handler>,
}

impl Handler for Quota {
    fn handle(&self, r: &Request) -> Response {
        if r.used < self.limit {
            return self.next.handle(r);
        }
        (429, "kvota")
    }
}

/// ConcreteHandler: odgovara umesto kraja lanca kad ima spremno.
pub struct Cache {
    pub paths: Vec<&'static str>,
    pub next: Box<dyn Handler>,
}

impl Handler for Cache {
    fn handle(&self, r: &Request) -> Response {
        match self.paths.contains(&r.path) {
            true => (200, "keš"),
            false => self.next.handle(r),
        }
    }
}

/// Poslednja karika nema polje `next` i uvek odgovara.
pub struct Routes;

impl Handler for Routes {
    fn handle(&self, r: &Request) -> Response {
        match r.path {
            "/cene" | "/izvoz" => (200, "podaci"),
            _ => (404, "putanja"),
        }
    }
}

/// Redosled piše samo ovde. Sastavlja se od kraja, jer karika mora
/// da dobije sledeću već gotovu.
pub fn chain() -> Box<dyn Handler> {
    let cache = Cache {
        paths: vec!["/cene"],
        next: Box::new(Routes),
    };
    let quota = Quota {
        limit: 100,
        next: Box::new(cache),
    };
    Box::new(Auth {
        keys: vec!["ana", "marko"],
        next: Box::new(quota),
    })
}
