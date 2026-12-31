/// Podešavanja kao dva pogleda u tekst fajla.
pub struct Config<'a> {
    pub host: &'a str,
    pub user: &'a str,
}

/// Vrednost uz ključ, u tekstu oblika `host=db1; user=ana`.
fn field<'a>(text: &'a str, key: &str) -> Option<&'a str> {
    let mut pairs = text.split(';').filter_map(|p| p.split_once('='));
    let (_, value) = pairs.find(|(name, _)| name.trim() == key)?;
    Some(value.trim())
}

impl<'a> Config<'a> {
    /// Ništa se ne kopira: oba polja vode u `text`.
    pub fn parse(text: &'a str) -> Option<Config<'a>> {
        let host = field(text, "host")?;
        let user = field(text, "user")?;
        Some(Config { host, user })
    }
}

/// Server drži podešavanja, pa i on mora da nosi oznaku.
struct Server<'a> {
    config: Config<'a>,
    served: u32,
}

impl<'a> Server<'a> {
    fn new(config: Config<'a>) -> Server<'a> {
        Server { config, served: 0 }
    }

    fn report(&self) -> String {
        let Config { host, user } = &self.config;
        format!("{user}@{host}, zahteva: {}", self.served)
    }
}

/// Tekst fajla, i koliko je zahteva stiglo posle čitanja.
type Read = (String, u32);

/// Fajlovi stižu jedan po jedan, dok server već radi.
pub fn run(files: impl Iterator<Item = Read>) -> Option<String> {
    let mut last = None;
    for (text, requests) in files {
        // Server gleda u text, a text traje samo ovaj krug petlje.
        let mut server = Server::new(Config::parse(&text)?);
        server.served += requests;
        last = Some(server.report());
    }
    last
}
