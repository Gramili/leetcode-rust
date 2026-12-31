/// Kurs evra. `fetch` je upit banci.
pub struct Rates<F> {
    fetch: F,
    last: Option<u32>,
}

impl<F: FnMut() -> u32> Rates<F> {
    pub fn new(fetch: F) -> Self {
        Rates { fetch, last: None }
    }

    /// Pamti prvi odgovor banke samo ako je pamćenje uključeno.
    pub fn euro(&mut self) -> u32 {
        // Ista metoda, a radi drugo čim bilo ko uključi feature.
        if cfg!(not(feature = "cache")) {
            self.last = None;
        }
        *self.last.get_or_insert_with(&mut self.fetch)
    }
}
