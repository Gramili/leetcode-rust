/// Služba koja izdaje pravo na posao, ali samo na određeno vreme.
#[derive(Default)]
pub struct LockService {
    /// Do kada je zauzeto. Od tog trenutka je opet slobodno.
    until: u32,
}

/// Potvrda da je pravo dobijeno. Nije potvrda da još važi.
pub struct Lease {
    pub until: u32,
}

impl LockService {
    pub fn acquire(&mut self, now: u32, ttl: u32) -> Option<Lease> {
        if now < self.until {
            // Neko drugi radi, ili bar njegov zakup još traje.
            return None;
        }
        self.until = now + ttl;
        Some(Lease { until: self.until })
    }
}

/// Skladište sa rasporedom dostave: spisak paketa za sutra.
#[derive(Default)]
pub struct Store {
    pub plan: Vec<u32>,
}

/// Upiši raspored. Zakup je uzet na početku, i to je sve.
pub fn publish(store: &mut Store, plan: Vec<u32>) {
    // Skladište ne zna ko piše, ni da li još sme.
    store.plan = plan;
}
