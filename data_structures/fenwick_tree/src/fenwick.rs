//! Fenwick tree: svako polje čuva zbir dela čija je dužina najniži bit
//! njegovog rednog broja.
//! Izmena O(log n), zbir O(log n), pravljenje O(n).

pub struct Fenwick {
    /// Polja se broje od 1; polje 0 se ne koristi.
    tree: Vec<i64>,
}

/// Najniži upaljen bit, kao broj: za 12 (1100) to je 4 (100).
fn low_bit(i: usize) -> usize {
    i & i.wrapping_neg()
}

impl Fenwick {
    pub fn new(items: &[i64]) -> Self {
        let mut tree = vec![0];
        tree.extend_from_slice(items);
        for i in 1..tree.len() {
            // Polje je gotovo, pa svoj zbir preda prvom širem od sebe.
            let wider = i + low_bit(i);
            if wider < tree.len() {
                tree[wider] += tree[i];
            }
        }
        Self { tree }
    }

    /// Dodaje `delta` elementu na mestu `at`.
    pub fn add(&mut self, at: usize, delta: i64) {
        let mut i = at + 1;
        while i < self.tree.len() {
            self.tree[i] += delta;
            // Sledeće polje koje takođe pokriva ovaj element.
            i += low_bit(i);
        }
    }

    /// Zbir prvih `count` elemenata.
    pub fn prefix(&self, count: usize) -> i64 {
        let (mut i, mut total) = (count, 0);
        while i > 0 {
            total += self.tree[i];
            // Ovaj deo je uračunat; nastavlja se tačno ispred njega.
            i -= low_bit(i);
        }
        total
    }

    /// Zbir elemenata od `from` do `to`, bez `to`.
    pub fn sum(&self, from: usize, to: usize) -> i64 {
        self.prefix(to) - self.prefix(from)
    }
}
