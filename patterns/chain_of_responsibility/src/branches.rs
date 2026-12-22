/// Zahtev: putanja, ime iz ključa i koliko je poziva već potrošeno.
pub struct Request<'a> {
    pub path: &'a str,
    pub key: &'a str,
    pub used: u32,
}

/// Odgovor: broj i ko ga je dao.
pub type Response = (u16, &'static str);

const KEYS: [&str; 2] = ["ana", "marko"];
const LIMIT: u32 = 100;

/// Prvo putanja, pa u svakoj grani provere koje toj putanji trebaju.
pub fn handle(r: &Request) -> Response {
    match r.path {
        "/cene" => prices(r),
        "/izvoz" => export(r),
        _ => (404, "putanja"),
    }
}

/// Napisana prva, sa svim proverama.
fn prices(r: &Request) -> Response {
    if !KEYS.contains(&r.key) {
        return (401, "ključ");
    }
    if r.used >= LIMIT {
        return (429, "kvota");
    }
    // Cenovnik se retko menja, pa je već spreman.
    (200, "keš")
}

/// Dodata kasnije: ključ je prepisan odozgo, a kvota nije.
fn export(r: &Request) -> Response {
    let known = KEYS.contains(&r.key);
    if !known {
        return (401, "ključ");
    }
    (200, "podaci")
}
