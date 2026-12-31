use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;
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
    /// Slučajan broj i sat funkcija uzima sama, pa ih ne vidi niko spolja.
    pub fn issue(life: Duration) -> Code {
        // Dovoljno za primer; pravi kod traži kriptografski izvor.
        let draw = RandomState::new().hash_one(0u32);
        Code {
            digits: 1000 + (draw % 9000) as u32,
            until: SystemTime::now() + life,
        }
    }

    pub fn enter(&self, typed: u32) -> Answer {
        // Prvo čitanje sata: da li kod još važi.
        if SystemTime::now() > self.until {
            return Answer::Expired;
        }
        if typed == self.digits {
            return Answer::Accepted;
        }
        // Drugo čitanje, da bi se reklo koliko je ostalo.
        let left = self.until.duration_since(SystemTime::now());
        Answer::Wrong {
            left: left.expect("rok je proveren na početku"),
        }
    }
}
