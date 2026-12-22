//! Sve unapred: konstruktor složi ceo redosled u jedan niz, a next čita.
//! Konstruktor O(k · n) u najgorem slučaju, next O(1); memorija O(n).

pub struct ZigzagIterator {
    // Svi brojevi, već u traženom redosledu.
    values: Vec<i32>,
    // Mesto prvog koji još nije vraćen.
    next: usize,
}

impl ZigzagIterator {
    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {
        Self::from_lists(vec![v1, v2])
    }

    /// Dodatno pitanje: bilo koliko nizova.
    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
        let rounds = lists.iter().map(Vec::len).max().unwrap_or(0);
        let total = lists.iter().map(Vec::len).sum();
        let mut values = Vec::with_capacity(total);
        // Jedan krug uzima iz svakog niza broj sa istog mesta.
        for round in 0..rounds {
            for list in &lists {
                // Kraći niz na tom mestu nema ništa, i samo se preskoči.
                values.extend(list.get(round));
            }
        }
        ZigzagIterator { values, next: 0 }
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
