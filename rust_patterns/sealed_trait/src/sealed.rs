/// Prevoznik za koji biblioteka računa cenu i rok. Ovo je verzija 1.1.
///
/// Zapečaćen je: zvati ga može svako, a implementira ga samo ova
/// biblioteka. Nove metode zato mogu da stignu u svakoj verziji.
pub trait Carrier: private::Sealed {
    fn name(&self) -> &str;

    /// Cena u dinarima.
    fn price(&self, grams: u32) -> u32;

    /// Rok u danima. U verziji 1.0 ove metode nije bilo.
    fn days(&self) -> u32;
}

// Modul nije `pub`, pa ime iz njega spolja ne može da se napiše.
mod private {
    pub trait Sealed {}

    // Spisak svih koji smeju da budu prevoznici.
    impl Sealed for super::Post {}
    impl Sealed for super::Courier {}
}

pub struct Post;

pub struct Courier {
    pub express: bool,
}

impl Carrier for Post {
    fn name(&self) -> &str {
        "pošta"
    }

    fn price(&self, grams: u32) -> u32 {
        150 + grams / 10
    }

    fn days(&self) -> u32 {
        3
    }
}

impl Carrier for Courier {
    fn name(&self) -> &str {
        "kurir"
    }

    fn price(&self, grams: u32) -> u32 {
        let base = 350 + grams / 5;
        if self.express { base * 2 } else { base }
    }

    fn days(&self) -> u32 {
        if self.express { 1 } else { 2 }
    }
}

/// Ponuda koju biblioteka sastavi za bilo kog prevoznika.
pub fn offer(carrier: &dyn Carrier, grams: u32) -> String {
    let (name, price) = (carrier.name(), carrier.price(grams));
    format!("{name}: {price} din, dana: {}", carrier.days())
}
