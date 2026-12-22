//! Gotov iterator `flatten`, i jedan broj izvađen unapred.
//! Ukupno O(n + R); memorija O(1).

use std::iter::Flatten;
use std::vec::IntoIter;

pub struct Vector2D {
    // Svi brojevi posle pripremljenog, red po red, bez praznih redova.
    rest: Flatten<IntoIter<Vec<i32>>>,
    // Sledeći broj, već izvađen. None znači da je kraj.
    upcoming: Option<i32>,
}

impl Vector2D {
    pub fn new(vec: Vec<Vec<i32>>) -> Self {
        // into_iter preuzima redove; ništa se ne kopira.
        let mut rest = vec.into_iter().flatten();
        // Bez ovoga has_next ne bi imao u šta da pogleda.
        let upcoming = rest.next();
        Vector2D { rest, upcoming }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.upcoming.expect("next samo kad ima još");
        // Na mesto vraćenog odmah dolazi sledeći, ili None.
        self.upcoming = self.rest.next();
        value
    }

    pub fn has_next(&self) -> bool {
        self.upcoming.is_some()
    }
}
