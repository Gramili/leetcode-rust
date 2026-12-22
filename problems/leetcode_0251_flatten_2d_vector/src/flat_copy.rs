//! Sve unapred: konstruktor prepiše redove u jedan niz, a next samo čita.
//! Konstruktor O(n + R), next O(1); memorija O(n).

pub struct Vector2D {
    // Svi brojevi, jedan za drugim. Granica između redova više nema.
    values: Vec<i32>,
    // Mesto prvog koji još nije vraćen.
    next: usize,
}

impl Vector2D {
    pub fn new(vec: Vec<Vec<i32>>) -> Self {
        // Nadoveže sve redove. Prazan red ne doda ništa, pa nestane sam.
        let values = vec.concat();
        Vector2D { values, next: 0 }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.values[self.next];
        self.next += 1;
        value
    }

    pub fn has_next(&self) -> bool {
        self.next < self.values.len()
    }
}
