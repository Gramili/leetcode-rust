use std::collections::HashMap;

/// Baza i keš su dva odvojena servera. Svaka funkcija od jednog reda je
/// jedan poziv preko mreže, i između dva poziva mogu da rade i drugi.
#[derive(Default)]
pub struct Shop {
    pub db: HashMap<u32, u32>,
    pub cache: HashMap<u32, u32>,
}

impl Shop {
    /// Cena koju traži kupac.
    pub fn price(&mut self, id: u32) -> Option<u32> {
        if let Some(price) = self.look(id) {
            // Pogodak: baza se ne dira.
            return Some(price);
        }
        let price = self.load(id)?;
        // Od čitanja baze do upisa u keš cena je samo kod kupca.
        self.keep(id, price);
        Some(price)
    }

    /// Nova cena: prvo u bazu, pa ista vrednost u keš.
    pub fn change(&mut self, id: u32, price: u32) {
        self.save(id, price);
        // Ovde može da se umetne druga izmena, cela.
        self.publish(id, price);
    }

    pub fn look(&self, id: u32) -> Option<u32> {
        self.cache.get(&id).copied()
    }

    pub fn load(&self, id: u32) -> Option<u32> {
        self.db.get(&id).copied()
    }

    pub fn keep(&mut self, id: u32, price: u32) {
        self.cache.insert(id, price);
    }

    pub fn save(&mut self, id: u32, price: u32) {
        self.db.insert(id, price);
    }

    /// Keš prima ono što stigne poslednje, a ne ono što je novije.
    pub fn publish(&mut self, id: u32, new: u32) {
        self.cache.insert(id, new);
    }
}
