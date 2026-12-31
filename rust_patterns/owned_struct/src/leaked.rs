/// `'static` znači: tekst traje do kraja programa.
pub struct Config {
    pub host: &'static str,
    pub user: &'static str,
}

/// Vrednost uz ključ, u tekstu oblika `host=db1; user=ana`.
fn field<'a>(text: &'a str, key: &str) -> Option<&'a str> {
    let mut pairs = text.split(';').filter_map(|p| p.split_once('='));
    let (_, value) = pairs.find(|(name, _)| name.trim() == key)?;
    Some(value.trim())
}

/// Tekst se namerno nikad ne oslobađa, pa pogledi smeju napolje.
pub fn load(text: String) -> Option<Config> {
    let text: &'static str = Box::leak(text.into_boxed_str());
    let host = field(text, "host")?;
    let user = field(text, "user")?;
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
        // Stari pogledi nestaju, a tekst u koji su gledali ostaje.
        server.config = load(text)?;
        server.served += requests;
    }
    Some(server.report())
}
