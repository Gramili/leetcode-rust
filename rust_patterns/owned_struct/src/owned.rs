/// Podešavanja su vlasnik svojih vrednosti. Oznake trajanja nema.
pub struct Config {
    pub host: String,
    pub user: String,
}

/// Vrednost uz ključ, u tekstu oblika `host=db1; user=ana`.
/// Ovde pozajmica vredi: pogled traje samo dok traje `load`.
fn field<'a>(text: &'a str, key: &str) -> Option<&'a str> {
    let mut pairs = text.split(';').filter_map(|p| p.split_once('='));
    let (_, value) = pairs.find(|(name, _)| name.trim() == key)?;
    Some(value.trim())
}

/// Prepisuju se samo dve vrednosti, a ceo tekst nestaje na kraju.
pub fn load(text: String) -> Option<Config> {
    let host = field(&text, "host")?.to_string();
    let user = field(&text, "user")?.to_string();
    Some(Config { host, user })
}

struct Server {
    config: Config,
    served: u32,
}

impl Server {
    fn report(&self) -> String {
        let Config { host, user } = &self.config;
        format!("{user}@{host}, zahteva: {}", self.served)
    }
}

/// Tekst fajla, i koliko je zahteva stiglo posle čitanja.
type Read = (String, u32);

/// Fajlovi stižu jedan po jedan, dok server već radi.
pub fn run(mut files: impl Iterator<Item = Read>) -> Option<String> {
    let (text, served) = files.next()?;
    let config = load(text)?;
    let mut server = Server { config, served };
    for (text, requests) in files {
        // Dodela oslobodi stare vrednosti i useli nove.
        server.config = load(text)?;
        server.served += requests;
    }
    Some(server.report())
}
