/// Svi prevoznici na jednom mestu. Ovo je verzija 1.1.
///
/// Uz `non_exhaustive` tuđ `match` mora da ima i granu `_`, pa nov
/// prevoznik ne lomi one koji po njemu granaju.
#[non_exhaustive]
#[derive(Clone, Copy)]
pub enum Carrier {
    Post,
    Courier { express: bool },
}

impl Carrier {
    pub fn name(self) -> &'static str {
        match self {
            Carrier::Post => "pošta",
            Carrier::Courier { .. } => "kurir",
        }
    }

    /// Cena u dinarima.
    pub fn price(self, grams: u32) -> u32 {
        match self {
            Carrier::Post => 150 + grams / 10,
            Carrier::Courier { express: false } => 350 + grams / 5,
            Carrier::Courier { express: true } => 2 * (350 + grams / 5),
        }
    }

    /// Rok u danima. U verziji 1.0 ove metode nije bilo.
    pub fn days(self) -> u32 {
        match self {
            Carrier::Post => 3,
            Carrier::Courier { express: false } => 2,
            Carrier::Courier { express: true } => 1,
        }
    }
}

/// Ponuda koju biblioteka sastavi za bilo kog prevoznika.
pub fn offer(carrier: Carrier, grams: u32) -> String {
    let (name, price) = (carrier.name(), carrier.price(grams));
    format!("{name}: {price} din, dana: {}", carrier.days())
}
