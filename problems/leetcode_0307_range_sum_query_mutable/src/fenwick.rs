//! Fenwick tree: polje i čuva zbir onoliko brojeva kolika je najniža
//! jedinica u binarnom zapisu broja i.
//! Izmena O(log n), zbir O(log n); memorija O(n).

pub struct NumArray {
    // Trenutne vrednosti, da izmena zna za koliko se broj promenio.
    nums: Vec<i32>,
    // Polja se broje od 1; polje 0 se ne koristi.
    tree: Vec<i32>,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        let mut tree = vec![0];
        tree.extend(&nums);
        for i in 1..tree.len() {
            // Polje je gotovo, pa svoj zbir preda prvom širem od sebe.
            let wider = i + (i & i.wrapping_neg());
            if wider < tree.len() {
                tree[wider] += tree[i];
            }
        }
        NumArray { nums, tree }
    }

    pub fn update(&mut self, index: i32, val: i32) {
        let at = index as usize;
        // Zadatak daje novu vrednost, a zbirovima treba razlika.
        let delta = val - std::mem::replace(&mut self.nums[at], val);
        let mut i = at + 1;
        while i < self.tree.len() {
            self.tree[i] += delta;
            // Dodavanje najniže jedinice vodi na prvo šire polje.
            i += i & i.wrapping_neg();
        }
    }

    /// Zbir od left do right, a right pripada delu.
    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        // Prvih `hi` brojeva manje prvih `lo`.
        let (mut lo, mut hi) = (left as usize, right as usize + 1);
        let mut total = 0;
        while hi > lo {
            total += self.tree[hi];
            // Brisanje najniže jedinice: kraj prethodnog dela.
            hi &= hi - 1;
        }
        while lo > hi {
            total -= self.tree[lo];
            lo &= lo - 1;
        }
        // Dva puta su se srela. Ostatak bi se dodao, pa oduzeo.
        total
    }
}
