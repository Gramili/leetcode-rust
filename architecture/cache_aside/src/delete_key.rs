use std::collections::HashMap;

/// Koliko sekundi zapamćena cena važi.
pub const TTL: u32 = 60;

/// Cena u kešu, i trenutak do kog sme da se koristi.
pub struct Entry {
    pub price: u32,
    pub until: u32,
}

/// Baza i keš su dva odvojena servera. Svaka mala funkcija je jedan
/// poziv preko mreže. Vreme `now` se zadaje, da bi test bio ponovljiv.
#[derive(Default)]
pub struct Shop {
    pub db: HashMap<u32, u32>,
    pub cache: HashMap<u32, Entry>,
    pub now: u32,
}

impl Shop {
    /// Cena koju traži kupac.
    pub fn price(&mut self, id: u32) -> Option<u32> {
        if let Some(price) = self.look(id) {
            // Pogodak: baza se ne dira.
            return Some(price);
        }
        let price = self.load(id)?;
        // Uski razmak: ako ključ neko obriše baš sada, sledeći red
        // vrati staru cenu u keš. Tada pomaže samo rok.
        self.keep(id, price);
        Some(price)
    }

    /// Nova cena: prvo u bazu, pa ključ napolje iz keša.
    pub fn change(&mut self, id: u32, price: u32) {
        self.save(id, price);
        self.forget(id);
    }

    pub fn look(&self, id: u32) -> Option<u32> {
        let entry = self.cache.get(&id)?;
        // Istekla cena je isto što i cena koje nema.
        (self.now < entry.until).then_some(entry.price)
    }

    pub fn load(&self, id: u32) -> Option<u32> {
        self.db.get(&id).copied()
    }

    pub fn keep(&mut self, id: u32, price: u32) {
        let until = self.now + TTL;
        self.cache.insert(id, Entry { price, until });
    }

    pub fn save(&mut self, id: u32, price: u32) {
        self.db.insert(id, price);
    }

    /// Brisanje ne nosi vrednost, pa ne može da upiše pogrešnu.
    pub fn forget(&mut self, id: u32) {
        self.cache.remove(&id);
    }
}
