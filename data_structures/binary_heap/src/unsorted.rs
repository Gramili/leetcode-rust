//! Red po važnosti u neuređenom nizu: ubacivanje je besplatno, a svako
//! vađenje pregleda sve.
//! push O(1) u proseku, pop O(n).

pub struct Bag<T> {
    items: Vec<T>,
}

impl<T: Ord> Bag<T> {
    pub fn new() -> Self {
        Self { items: Vec::new() }
    }

    pub fn push(&mut self, item: T) {
        // Redosled se ne čuva, pa novi staje na prvo slobodno mesto.
        self.items.push(item);
    }

    pub fn pop(&mut self) -> Option<T> {
        // O elementima se ne zna ništa, pa najveći može da bude svuda.
        let mut best = 0;
        for i in 1..self.items.len() {
            if self.items[i] > self.items[best] {
                best = i;
            }
        }
        if self.items.is_empty() {
            return None;
        }
        // Rupu popuni poslednji, da se ostali ne bi pomerali.
        Some(self.items.swap_remove(best))
    }
}

impl<T: Ord> Default for Bag<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T> From<Vec<T>> for Bag<T> {
    /// Niz je već ispravan takav kakav je.
    fn from(items: Vec<T>) -> Self {
        Self { items }
    }
}
