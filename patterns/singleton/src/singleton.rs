use std::sync::atomic::{AtomicU64, Ordering};

/// Singleton: polje je privatno i nema funkcije koja pravi nov `Ids`,
/// pa van ovog fajla ne može da nastane drugi.
pub struct Ids {
    next: AtomicU64,
}

/// Jedini primerak. Postoji od početka do kraja programa.
static INSTANCE: Ids = Ids {
    next: AtomicU64::new(1),
};

impl Ids {
    /// Pristup sa svakog mesta, bez ijednog argumenta.
    pub fn instance() -> &'static Ids {
        &INSTANCE
    }

    /// Čitanje i uvećanje su jedan korak, pa dve niti ne mogu da
    /// dobiju isti broj.
    pub fn next_id(&self) -> u64 {
        self.next.fetch_add(1, Ordering::Relaxed)
    }
}

/// Modul više ne drži izvor. Da ga koristi, vidi se tek u telu metode.
pub struct Module;

impl Module {
    pub fn issue(&self) -> u64 {
        Ids::instance().next_id()
    }
}

/// Brojevi dokumenata. Kreću od onoga gde je program stao, a ne od 1.
pub fn run(calls: &[&str]) -> Vec<u64> {
    calls.iter().map(|_| Module.issue()).collect()
}
