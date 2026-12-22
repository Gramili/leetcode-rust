/// Ista strana mosta kao i pre: isporučuje tekst.
pub trait Channel {
    fn deliver(&self, text: &str, out: &mut Vec<String>);
}

pub struct Sms;
pub struct Mail;
pub struct Push;

impl Channel for Sms {
    fn deliver(&self, text: &str, out: &mut Vec<String>) {
        // Pravi SMS prima 160 znakova; 20 je da se podela vidi.
        let letters: Vec<char> = text.chars().collect();
        for piece in letters.chunks(20) {
            out.push(format!("sms: {}", String::from_iter(piece)));
        }
    }
}

impl Channel for Mail {
    fn deliver(&self, text: &str, out: &mut Vec<String>) {
        out.push(format!("mejl: {text}"));
    }
}

impl Channel for Push {
    fn deliver(&self, text: &str, out: &mut Vec<String>) {
        out.push(format!("push: {text}"));
    }
}

/// Ono što program zove.
pub trait Notice {
    fn send(&self, text: &str, out: &mut Vec<String>);
}

/// Kanal je deo tipa: `Reminder<Sms>` i `Reminder<Mail>` su dva tipa,
/// napisana jednom.
pub struct Reminder<C> {
    pub channel: C,
}

pub struct Alarm<C> {
    pub channel: C,
}

impl<C: Channel> Notice for Reminder<C> {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        self.channel.deliver(text, out);
    }
}

impl<C: Channel> Notice for Alarm<C> {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        let urgent = format!("HITNO: {text}");
        for _ in 0..3 {
            // Prevodilac ovde zna tačno koji je kanal.
            self.channel.deliver(&urgent, out);
        }
    }
}

type Built = Option<Box<dyn Notice>>;

/// Za već poznat kanal bira vrstu. `C` se završava ovde: spolja se vidi
/// samo `dyn Notice`.
fn build<C: Channel + 'static>(kind: &str, channel: C) -> Built {
    Some(match kind {
        "podsetnik" => Box::new(Reminder { channel }),
        "uzbuna" => Box::new(Alarm { channel }),
        _ => return None,
    })
}

/// Naziv iz podešavanja mora negde da postane tip, i to je ovo mesto.
pub fn make(kind: &str, channel: &str) -> Built {
    match channel {
        "sms" => build(kind, Sms),
        "mejl" => build(kind, Mail),
        "push" => build(kind, Push),
        _ => None,
    }
}
