//! Jedan broj je uvek izvađen unapred i čeka u polju.
//! Svaki poziv O(1); memorija O(1).

pub struct PeekingIterator<I: Iterator<Item = i32>> {
    // Sve posle broja koji čeka.
    source: I,
    // Sledeći broj, već izvađen iz izvora. None znači da je kraj.
    upcoming: Option<i32>,
}

impl<I: Iterator<Item = i32>> PeekingIterator<I> {
    pub fn new(mut source: I) -> Self {
        // Od početka važi: ono što je sledeće već je ovde.
        let upcoming = source.next();
        PeekingIterator { source, upcoming }
    }

    /// Sledeći broj, ali ostaje na redu. Izvor se ne dira, pa &self.
    pub fn peek(&self) -> i32 {
        self.upcoming.expect("peek samo kad ima još")
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.upcoming.expect("next samo kad ima još");
        // Mesto se odmah dopuni, da pravilo važi i posle poziva.
        self.upcoming = self.source.next();
        value
    }

    pub fn has_next(&self) -> bool {
        self.upcoming.is_some()
    }
}
