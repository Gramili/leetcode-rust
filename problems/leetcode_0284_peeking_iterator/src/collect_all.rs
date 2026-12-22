//! Ceo izvor unapred u niz, a pogled je čitanje bez pomeranja.
//! Konstruktor O(n), ostalo O(1); memorija O(n).

pub struct PeekingIterator {
    // Sve što je izvor imao.
    values: Vec<i32>,
    // Mesto prvog koji još nije vraćen.
    next: usize,
}

impl PeekingIterator {
    pub fn new(source: impl Iterator<Item = i32>) -> Self {
        // Isprazni izvor do kraja. Ako kraja nema, nema ni povratka.
        let values = source.collect();
        PeekingIterator { values, next: 0 }
    }

    /// Sledeći broj, ali ostaje na redu.
    pub fn peek(&self) -> i32 {
        // Bez pomeranja mesta: to je jedina razlika od next.
        *self.values.get(self.next).expect("peek samo kad ima još")
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.peek();
        self.next += 1;
        value
    }

    pub fn has_next(&self) -> bool {
        self.next < self.values.len()
    }
}
