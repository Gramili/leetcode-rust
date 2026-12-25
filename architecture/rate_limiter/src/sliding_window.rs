use std::collections::VecDeque;

/// Dozvola po kupcu: najviše toliko zahteva u jednom prozoru.
pub const LIMIT: usize = 5;
/// Dužina prozora u sekundama.
pub const WINDOW: u32 = 10;

/// Prozor je uvek poslednjih deset sekundi, pa se pamte vremena.
#[derive(Default)]
pub struct Limiter {
    passed: VecDeque<u32>,
}

impl Limiter {
    /// Sme li zahtev koji je stigao u sekundi `now`?
    pub fn allow(&mut self, now: u32) -> bool {
        // Najstariji je napred; ispada čim napuni deset sekundi.
        while self.passed.front().is_some_and(|t| now - t >= WINDOW) {
            self.passed.pop_front();
        }
        if self.passed.len() == LIMIT {
            // Odbijen se ne pamti, inače uporan kupac ne bi prošao.
            return false;
        }
        self.passed.push_back(now);
        true
    }
}
