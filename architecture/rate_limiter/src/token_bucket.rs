/// Na koliko sekundi stiže nov žeton: 5 na svakih 10 sekundi.
pub const EVERY: u32 = 2;

/// Kofa sa žetonima. Zahtev uzme jedan, a vreme ih vraća.
pub struct Limiter {
    /// Koliko ih najviše stane: toliki je dozvoljen nalet.
    burst: u32,
    tokens: u32,
    /// Do koje su sekunde žetoni već dodati.
    filled: u32,
}

impl Limiter {
    /// Nova kofa je puna, pa prvi nalet prolazi.
    pub fn new(burst: u32) -> Self {
        Limiter {
            burst,
            tokens: burst,
            filled: 0,
        }
    }

    /// Sme li zahtev koji je stigao u sekundi `now`?
    pub fn allow(&mut self, now: u32) -> bool {
        // Niko ne dodaje žetone u pozadini: računaju se tek sada.
        let fresh = (now - self.filled) / EVERY;
        // Pomera se za cele žetone, a započet ostaje za sledeći put.
        self.filled += fresh * EVERY;
        self.tokens = (self.tokens + fresh).min(self.burst);
        if self.tokens == 0 {
            return false;
        }
        self.tokens -= 1;
        true
    }
}
