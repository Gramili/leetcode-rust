use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};

/// Koliko sekundi zapamćena cena važi.
pub const TTL: u32 = 60;

/// Mesto za jednu cenu. Postoji i pre nego što cena stigne iz baze.
pub struct Slot {
    until: u32,
    price: OnceLock<u32>,
}

/// Keš u memoriji jednog programa, zajednički za sve njegove niti.
#[derive(Default)]
pub struct Cache {
    slots: Mutex<HashMap<u32, Arc<Slot>>>,
}

impl Cache {
    /// Cena iz keša. Kad je nema, `load` pozove samo prvi koji naiđe,
    /// a ostali na istom mestu sačekaju njegov odgovor.
    pub fn price<F>(&self, id: u32, now: u32, load: F) -> u32
    where
        F: FnOnce() -> u32,
    {
        let slot = self.slot(id, now);
        // Mapa je ovde već otključana: čeka se samo ovaj artikal.
        *slot.price.get_or_init(load)
    }

    /// Mesto koje još važi, ili novo prazno.
    fn slot(&self, id: u32, now: u32) -> Arc<Slot> {
        let mut slots = self.slots.lock().unwrap();
        let known = slots.get(&id).filter(|s| now < s.until);
        if let Some(slot) = known {
            return Arc::clone(slot);
        }
        let price = OnceLock::new();
        let until = now + TTL;
        let fresh = Arc::new(Slot { until, price });
        slots.insert(id, Arc::clone(&fresh));
        fresh
    }

    /// Posle izmene u bazi: mesto se izbaci iz mape. Ko ga još drži,
    /// upisaće cenu u mesto koje novi kupci više ne mogu da nađu.
    pub fn forget(&self, id: u32) {
        self.slots.lock().unwrap().remove(&id);
    }
}
