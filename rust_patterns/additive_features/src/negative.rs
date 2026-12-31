/// Kurs evra. `fetch` je upit banci.
pub struct Rates<F> {
    fetch: F,
    last: Option<u32>,
}

impl<F: FnMut() -> u32> Rates<F> {
    pub fn new(fetch: F) -> Self {
        Rates { fetch, last: None }
    }

    /// Pamti prvi odgovor banke, osim kad je pamćenje isključeno.
    pub fn euro(&mut self) -> u32 {
        // Tačno ili netačno je već upisano kad se biblioteka prevede.
        if cfg!(feature = "no_cache") {
            self.last = None;
        }
        *self.last.get_or_insert_with(&mut self.fetch)
    }
}
