use std::time::{Duration, SystemTime};

#[derive(Debug, PartialEq)]
pub enum Answer {
    Accepted,
    Wrong { left: Duration },
    Expired,
}

/// Kod za prijavu koji važi neko vreme.
pub struct Code {
    pub digits: u32,
    until: SystemTime,
}

impl Code {
    /// `draw` je već izvučen slučajan broj, a `now` već pročitan sat.
    pub fn issue(draw: u32, life: Duration, now: SystemTime) -> Code {
        Code {
            digits: 1000 + draw % 9000,
            until: now + life,
        }
    }

    pub fn enter(&self, typed: u32, now: SystemTime) -> Answer {
        // Isti `now` služi i za odluku i za poruku. Err znači da je
        // rok prošao, pa zasebna provera nije ni potrebna.
        let Ok(left) = self.until.duration_since(now) else {
            return Answer::Expired;
        };
        if typed == self.digits {
            return Answer::Accepted;
        }
        Answer::Wrong { left }
    }
}
