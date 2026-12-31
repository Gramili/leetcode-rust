/// Sve što kanal ume, na jednom mestu.
pub trait Channel {
    fn send(&self, text: &str) -> String;

    /// Pogodnost: ceo spisak poruka odjednom, iz bilo čega.
    fn send_all<'a, I>(&self, texts: I) -> Vec<String>
    where
        I: IntoIterator<Item = &'a str>,
    {
        texts.into_iter().map(|t| self.send(t)).collect()
    }

    /// Smena dobija svoju kopiju kanala.
    fn copy(&self) -> Self;
}

/// Pošta na jednu adresu.
pub struct Email(pub String);

impl Channel for Email {
    fn send(&self, text: &str) -> String {
        format!("{}: {text}", self.0)
    }

    fn copy(&self) -> Self {
        Email(self.0.clone())
    }
}

/// Poruka na telefon, kraća od zadatog broja znakova.
pub struct Sms(pub usize);

impl Channel for Sms {
    fn send(&self, text: &str) -> String {
        let short: String = text.chars().take(self.0).collect();
        format!("sms: {short}")
    }

    fn copy(&self) -> Self {
        Sms(self.0)
    }
}

/// Jedna vrsta kanala u spisku: ovo se prevodi.
pub fn alike<C: Channel>(channels: &[C], texts: &[&str]) -> Vec<String> {
    let send = |c: &C| c.copy().send_all(texts.iter().copied());
    channels.iter().flat_map(send).collect()
}

/// Mešan spisak: prevodilac staje već na ovom potpisu.
pub fn mixed(channels: &[Box<dyn Channel>], texts: &[&str]) -> usize {
    channels.len() * texts.len()
}
