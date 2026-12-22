/// Poruka je običan podatak: svi kanali imaju ista dva broja.
pub struct Message {
    pub parts: u32,
    pub price: u32,
}

#[derive(Clone, Copy)]
pub enum Kind {
    Email,
    Sms,
    Viber,
}

impl Kind {
    pub fn parse(name: &str) -> Option<Kind> {
        match name {
            "email" => Some(Kind::Email),
            "sms" => Some(Kind::Sms),
            "viber" => Some(Kind::Viber),
            _ => None,
        }
    }

    /// Sve što se zna o kanalu stoji u jednoj grani. Nema grane za
    /// „sve ostalo“, pa nov kanal bez odgovora ne prolazi prevođenje.
    pub fn message(self, length: u32) -> Message {
        let (parts, price) = match self {
            Kind::Email => (1, 1),
            Kind::Sms => (length.div_ceil(160), 5),
            Kind::Viber => (length.div_ceil(1000), 3),
        };
        Message { parts, price }
    }
}

/// Posao je obična funkcija, bez trait-a i bez kutija.
pub fn send_all(kind: Kind, length: u32, people: u32) -> u32 {
    let message = kind.message(length);
    people * message.parts * message.price
}
