/// Kurs evra. `fetch` je upit banci.
pub struct Rates<F> {
    fetch: F,
}

impl<F: FnMut() -> u32> Rates<F> {
    pub fn new(fetch: F) -> Self {
        Rates { fetch }
    }

    /// Uvek pita banku, ma šta da je uključeno.
    pub fn euro(&mut self) -> u32 {
        (self.fetch)()
    }
}

/// Kurs koji pamti prvi odgovor. Postoji samo uz feature.
#[cfg(feature = "cache")]
pub struct Cached<F> {
    rates: Rates<F>,
    last: Option<u32>,
}

#[cfg(feature = "cache")]
impl<F: FnMut() -> u32> Cached<F> {
    /// Ko hoće pamćenje, napiše to u svom kodu.
    pub fn new(rates: Rates<F>) -> Self {
        Cached { rates, last: None }
    }

    pub fn euro(&mut self) -> u32 {
        *self.last.get_or_insert_with(|| self.rates.euro())
    }
}
