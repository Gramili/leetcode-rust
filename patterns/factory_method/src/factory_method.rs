/// Product: poruka koja zna svoju podelu i svoju cenu.
pub trait Message {
    fn parts(&self) -> u32;
    fn price(&self) -> u32;
}

/// Creator: kanal kojim se šalje.
pub trait Channel {
    /// Factory method: jedini korak koji svaki kanal piše za sebe.
    fn message(&self, length: u32) -> Box<dyn Message>;

    /// Posao je isti za sve kanale i napisan je samo ovde. Ne pominje
    /// nijednu konkretnu poruku.
    fn send_all(&self, length: u32, people: u32) -> u32 {
        let mut total = 0;
        for _ in 0..people {
            // Ovde se ne vidi šta nastaje, samo da ume da odgovori.
            let message = self.message(length);
            let parts = message.parts();
            let price = message.price();
            total += parts * price;
        }
        total
    }
}

// ----- mejl: uvek jedan deo -----
struct Email;
impl Message for Email {
    fn parts(&self) -> u32 {
        1
    }
    fn price(&self) -> u32 {
        1
    }
}

pub struct EmailChannel;
impl Channel for EmailChannel {
    fn message(&self, _length: u32) -> Box<dyn Message> {
        Box::new(Email)
    }
}

// ----- SMS: delovi po 160 znakova -----
struct Sms {
    length: u32,
}
impl Message for Sms {
    fn parts(&self) -> u32 {
        self.length.div_ceil(160)
    }
    fn price(&self) -> u32 {
        5
    }
}

pub struct SmsChannel;
impl Channel for SmsChannel {
    fn message(&self, length: u32) -> Box<dyn Message> {
        Box::new(Sms { length })
    }
}

// ----- Viber: delovi po 1000 znakova -----
struct Viber {
    length: u32,
}
impl Message for Viber {
    fn parts(&self) -> u32 {
        self.length.div_ceil(1000)
    }
    fn price(&self) -> u32 {
        3
    }
}

pub struct ViberChannel;
impl Channel for ViberChannel {
    fn message(&self, length: u32) -> Box<dyn Message> {
        Box::new(Viber { length })
    }
}

/// Naziv iz podešavanja postaje kanal, jednom.
pub fn channel_for(kind: &str) -> Option<Box<dyn Channel>> {
    match kind {
        "email" => Some(Box::new(EmailChannel)),
        "sms" => Some(Box::new(SmsChannel)),
        "viber" => Some(Box::new(ViberChannel)),
        _ => None,
    }
}
