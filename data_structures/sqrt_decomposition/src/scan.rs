//! Prolaz: samo niz, a svako pitanje pregleda ceo opseg.
//! Izmena O(1), pitanje O(n).

pub struct Scan {
    items: Vec<i32>,
}

impl Scan {
    pub fn new(items: &[i32]) -> Self {
        Self {
            items: items.to_vec(),
        }
    }

    /// Element na mestu `at` postaje `value`.
    pub fn set(&mut self, at: usize, value: i32) {
        self.items[at] = value;
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {
        self.items[from..to].iter().filter(|v| **v < x).count()
    }
}
