/// Zahtev: putanja, ime iz ključa i koliko je poziva već potrošeno.
pub struct Request<'a> {
    pub path: &'a str,
    pub key: &'a str,
    pub used: u32,
}

/// Odgovor: broj i ko ga je dao.
pub type Response = (u16, &'static str);

/// Karika je funkcija. `None` znači „nije moje, pitaj dalje“.
pub type Link = Box<dyn Fn(&Request) -> Option<Response>>;

/// Svaka karika svoja podešavanja nosi u zatvorenju.
pub fn auth(keys: Vec<&'static str>) -> Link {
    Box::new(move |r| {
        let known = keys.contains(&r.key);
        (!known).then_some((401, "ključ"))
    })
}

pub fn quota(limit: u32) -> Link {
    Box::new(move |r| (r.used >= limit).then_some((429, "kvota")))
}

pub fn cache(paths: Vec<&'static str>) -> Link {
    Box::new(move |r| {
        let ready = paths.contains(&r.path);
        ready.then_some((200, "keš"))
    })
}

pub fn routes() -> Link {
    Box::new(|r| {
        let found = ["/cene", "/izvoz"].contains(&r.path);
        found.then_some((200, "podaci"))
    })
}

/// Redosled je redosled u nizu, čita se odozgo nadole.
pub fn links() -> Vec<Link> {
    vec![
        auth(vec!["ana", "marko"]),
        quota(100),
        cache(vec!["/cene"]),
        routes(),
    ]
}

/// Prvi `Some` je odgovor. Karike iza njega se i ne pozivaju.
pub fn handle(links: &[Link], r: &Request) -> Response {
    links
        .iter()
        .find_map(|link| link(r))
        // Niko nije odgovorio: i to mora da ima ishod.
        .unwrap_or((404, "putanja"))
}
