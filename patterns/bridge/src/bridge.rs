/// Implementor: jedna strana mosta. Zna samo da isporuči tekst, a ne i
/// zašto se šalje.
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

/// Abstraction: druga strana mosta, ono što program zove.
pub trait Notice {
    fn send(&self, text: &str, out: &mut Vec<String>);
}

/// RefinedAbstraction: šalje se jednom. Polje `channel` je most.
pub struct Reminder {
    channel: Box<dyn Channel>,
}

/// RefinedAbstraction: upadljivo i tri puta, ma koji kanal bio.
pub struct Alarm {
    channel: Box<dyn Channel>,
}

impl Notice for Reminder {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        self.channel.deliver(text, out);
    }
}

impl Notice for Alarm {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        let urgent = format!("HITNO: {text}");
        for _ in 0..3 {
            // Preko mosta ide gotov tekst; podela je briga kanala.
            self.channel.deliver(&urgent, out);
        }
    }
}

/// Dve odvojene odluke, umesto jedne grane za svaki par.
pub fn make(kind: &str, channel: &str) -> Option<Box<dyn Notice>> {
    let channel: Box<dyn Channel> = match channel {
        "sms" => Box::new(Sms),
        "mejl" => Box::new(Mail),
        "push" => Box::new(Push),
        _ => return None,
    };
    Some(match kind {
        "podsetnik" => Box::new(Reminder { channel }),
        "uzbuna" => Box::new(Alarm { channel }),
        _ => return None,
    })
}
