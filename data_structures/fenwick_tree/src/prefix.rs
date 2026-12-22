//! Prefiksni zbirovi: svaki zbir je jedno oduzimanje, a izmena prepisuje
//! sve zbirove iza promenjenog mesta.
//! Izmena O(n), zbir O(1).

pub struct Sums {
    /// `prefix[i]` je zbir prvih i elemenata, pa je `prefix[0]` nula.
    prefix: Vec<i64>,
}

impl Sums {
    pub fn new(items: &[i64]) -> Self {
        let mut prefix = vec![0];
        let mut total = 0;
        for item in items {
            total += item;
            prefix.push(total);
        }
        Self { prefix }
    }

    /// Dodaje `delta` elementu na mestu `at`.
    pub fn add(&mut self, at: usize, delta: i64) {
        // Element ulazi u svaki duži prefiks, pa se svi ispravljaju.
        for total in &mut self.prefix[at + 1..] {
            *total += delta;
        }
    }

    /// Zbir elemenata od `from` do `to`, bez `to`.
    pub fn sum(&self, from: usize, to: usize) -> i64 {
        self.prefix[to] - self.prefix[from]
    }
}
