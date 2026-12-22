use std::cell::{Cell, RefCell};

#[derive(Default)]
pub struct LockService {
    until: u32,
}

/// Zakup nosi svoj rok, pa onaj ko radi može i sam da ga proveri.
pub struct Lease {
    until: u32,
}

impl LockService {
    pub fn acquire(&mut self, now: u32, ttl: u32) -> Option<Lease> {
        if now < self.until {
            return None;
        }
        self.until = now + ttl;
        Some(Lease { until: self.until })
    }
}

impl Lease {
    pub fn is_valid(&self, now: u32) -> bool {
        now < self.until
    }
}

/// Skladište sa rasporedom dostave: spisak paketa za sutra.
#[derive(Default)]
pub struct Store {
    pub plan: RefCell<Vec<u32>>,
}

/// Zakup je istekao pre upisa, pa se od posla odustaje.
#[derive(Debug, PartialEq)]
pub struct Expired;

/// Proveri zakup, pa upiši. `gap` je mesto gde proces može da stane;
/// test baš tu pusti drugi, da bi ishod bio ponovljiv.
pub fn publish(
    lease: &Lease,
    clock: &Cell<u32>,
    store: &Store,
    plan: Vec<u32>,
    gap: impl FnOnce(),
) -> Result<(), Expired> {
    if !lease.is_valid(clock.get()) {
        // Pauza je bila ranije, pa je ova provera uhvati.
        return Err(Expired);
    }
    // Od ovog reda „zakup važi“ je samo sećanje na staro stanje.
    gap();
    store.plan.replace(plan);
    Ok(())
}
