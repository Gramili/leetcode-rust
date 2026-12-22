//! Običan niz: i izmena i pitanje prođu kroz ceo traženi deo.
//! Izmena O(n), pitanje O(n).

pub struct Plain {
    items: Vec<i64>,
}

impl Plain {
    pub fn new(items: &[i64]) -> Self {
        Self {
            items: items.to_vec(),
        }
    }

    /// Dodaje `delta` svakom elementu od `from` do `to`, bez `to`.
    pub fn change(&mut self, from: usize, to: usize, delta: i64) {
        for item in &mut self.items[from..to] {
            *item += delta;
        }
    }

    pub fn sum(&self, from: usize, to: usize) -> i64 {
        self.items[from..to].iter().sum()
    }

    /// Za prazan deo najmanji ne postoji, pa je rezultat `None`.
    pub fn min(&self, from: usize, to: usize) -> Option<i64> {
        self.items[from..to].iter().copied().min()
    }

    pub fn max(&self, from: usize, to: usize) -> Option<i64> {
        self.items[from..to].iter().copied().max()
    }
}
