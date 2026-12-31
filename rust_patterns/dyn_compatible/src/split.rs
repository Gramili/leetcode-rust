/// Ono što svaka vrsta radi drugačije. Sve ovo staje u tabelu.
pub trait Channel {
    fn send(&self, text: &str) -> String;

    /// Kopija iza pokazivača, koji je uvek iste veličine.
    fn boxed_copy(&self) -> Box<dyn Channel>;
}

/// Pogodnosti koje se svode na `send`. Niko ih ne piše po vrsti.
pub trait ChannelExt: Channel {
    fn send_all<'a, I>(&self, texts: I) -> Vec<String>
    where
        I: IntoIterator<Item = &'a str>,
    {
        texts.into_iter().map(|t| self.send(t)).collect()
    }
}

// ?Sized pušta i sam dyn Channel, čija se veličina ne zna.
impl<C: Channel + ?Sized> ChannelExt for C {}

/// Pošta na jednu adresu.
pub struct Email(pub String);

impl Channel for Email {
    fn send(&self, text: &str) -> String {
        format!("{}: {text}", self.0)
    }

    fn boxed_copy(&self) -> Box<dyn Channel> {
        Box::new(Email(self.0.clone()))
    }
}

/// Poruka na telefon, kraća od zadatog broja znakova.
pub struct Sms(pub usize);

impl Channel for Sms {
    fn send(&self, text: &str) -> String {
        let short: String = text.chars().take(self.0).collect();
        format!("sms: {short}")
    }

    fn boxed_copy(&self) -> Box<dyn Channel> {
        Box::new(Sms(self.0))
    }
}

/// Smena dobija svoj spisak kanala, i svakom šalje sve poruke.
pub fn shift(all: &[Box<dyn Channel>], texts: &[&str]) -> Vec<String> {
    let own: Vec<_> = all.iter().map(|c| c.boxed_copy()).collect();
    let mut sent = Vec::new();
    for channel in &own {
        // Ista metoda radi i na poznatom tipu i na dyn Channel.
        sent.extend(channel.send_all(texts.iter().copied()));
    }
    sent
}
