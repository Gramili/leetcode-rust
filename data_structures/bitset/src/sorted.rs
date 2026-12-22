//! Uređen `Vec`: presek i unija jednim uporednim prolazom, O(n + m).
//! Pitanje O(log n). Memorija četiri bajta po elementu.

use std::cmp::Ordering;

pub struct Set {
    items: Vec<u32>,
}

impl Set {
    pub fn from_values(values: &[u32]) -> Self {
        let mut items = values.to_vec();
        items.sort_unstable();
        items.dedup();
        Self { items }
    }

    pub fn contains(&self, value: u32) -> bool {
        self.items.binary_search(&value).is_ok()
    }

    pub fn intersect(&self, other: &Set) -> Set {
        let (a, b) = (&self.items, &other.items);
        let (mut i, mut j, mut items) = (0, 0, Vec::new());
        while i < a.len() && j < b.len() {
            match a[i].cmp(&b[j]) {
                // Manji broj više nema para: sve dalje u drugom je veće.
                Ordering::Less => i += 1,
                Ordering::Greater => j += 1,
                Ordering::Equal => {
                    items.push(a[i]);
                    i += 1;
                    j += 1;
                }
            }
        }
        Set { items }
    }

    pub fn union(&self, other: &Set) -> Set {
        let (a, b) = (&self.items, &other.items);
        let mut items = Vec::with_capacity(a.len() + b.len());
        let (mut i, mut j) = (0, 0);
        while i < a.len() && j < b.len() {
            let next = a[i].min(b[j]);
            items.push(next);
            // Kad su jednaki, pomeraju se oba, pa nema duplikata.
            i += usize::from(a[i] == next);
            j += usize::from(b[j] == next);
        }
        // Od jednog skupa je ostao rep, i on ide ceo.
        items.extend_from_slice(&a[i..]);
        items.extend_from_slice(&b[j..]);
        Set { items }
    }

    pub fn values(&self) -> Vec<u32> {
        self.items.clone()
    }
}
