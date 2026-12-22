//! Običan niz: izmena je jedan upis, a zbir se sabira iz početka.
//! Izmena O(1), zbir O(n).

pub struct Sums {
    items: Vec<i64>,
}

impl Sums {
    pub fn new(items: &[i64]) -> Self {
        Self {
            items: items.to_vec(),
        }
    }

    /// Dodaje `delta` elementu na mestu `at`.
    pub fn add(&mut self, at: usize, delta: i64) {
        self.items[at] += delta;
    }

    /// Zbir elemenata od `from` do `to`, bez `to`.
    pub fn sum(&self, from: usize, to: usize) -> i64 {
        // Ništa nije izračunato unapred, pa se čita svaki element.
        self.items[from..to].iter().sum()
    }
}
