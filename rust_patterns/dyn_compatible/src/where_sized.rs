/// Isti trait, a dve metode su izuzete iz tabele.
pub trait Channel {
    fn send(&self, text: &str) -> String;

    fn send_all<'a, I>(&self, texts: I) -> Vec<String>
    where
        I: IntoIterator<Item = &'a str>,
        // Samo za tip poznate veličine, dakle ne za dyn Channel.
        Self: Sized,
    {
        texts.into_iter().map(|t| self.send(t)).collect()
    }

    fn copy(&self) -> Self
    where
        Self: Sized;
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

/// Mešan spisak prolazi, ali ume samo `send`.
pub fn shift(all: &[Box<dyn Channel>], texts: &[&str]) -> Vec<String> {
    // Kopija spiska ne može da se napravi, pa se šablon pozajmljuje.
    let mut sent = Vec::new();
    for channel in all {
        // Petlja iz send_all, napisana još jednom rukom.
        for text in texts {
            sent.push(channel.send(text));
        }
    }
    sent
}
