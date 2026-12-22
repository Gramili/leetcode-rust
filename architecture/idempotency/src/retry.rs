/// Odgovor servera: HTTP broj, ili `None` ako ga nije bilo na vreme.
pub type Answer = Option<u16>;

/// Ima li smisla poslati isti zahtev još jednom?
pub fn worth_retrying(answer: Answer) -> bool {
    match answer {
        // Možda je naplaćeno, a možda nije. Bezbedno samo uz ključ.
        None => true,
        // Previše zahteva, ili server trenutno ne može.
        Some(429 | 503) => true,
        // Uspeh, ili odbijanje koje bi i drugi put bilo isto.
        Some(_) => false,
    }
}

/// Koliko pokušaja, i kako raste gornja granica pauze, u ms.
pub struct Plan {
    pub attempts: u32,
    pub base: u32,
    pub cap: u32,
}

impl Plan {
    /// Granica pauze posle pokušaja `n`: base, pa duplo, do `cap`.
    pub fn limit(&self, n: u32) -> u32 {
        let doubled = 2u32.saturating_pow(n.saturating_sub(1));
        self.base.saturating_mul(doubled).min(self.cap)
    }

    /// Šalje dok ne dobije konačan odgovor ili ne potroši pokušaje.
    /// `random(max)` bira od 0 do `max`, a `wait` čeka; zadaju se
    /// spolja, pa test ne spava i zna svaku pauzu unapred.
    pub fn send(
        &self,
        mut server: impl FnMut() -> Answer,
        mut random: impl FnMut(u32) -> u32,
        mut wait: impl FnMut(u32),
    ) -> Answer {
        let mut answer = server();
        for n in 1..self.attempts {
            if !worth_retrying(answer) {
                break;
            }
            wait(random(self.limit(n)));
            answer = server();
        }
        answer
    }
}
