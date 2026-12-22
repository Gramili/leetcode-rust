//! Skup iz standardne biblioteke. Presek O(manji skup), a svaki broj je
//! posebno traženje. Memorija O(broj elemenata).

use std::collections::HashSet;

pub struct Set {
    items: HashSet<u32>,
}

impl Set {
    pub fn from_values(values: &[u32]) -> Self {
        Self {
            items: values.iter().copied().collect(),
        }
    }

    pub fn contains(&self, value: u32) -> bool {
        self.items.contains(&value)
    }

    pub fn intersect(&self, other: &Set) -> Set {
        // Biblioteka sama prolazi kroz manji skup, a pita veći.
        let both = self.items.intersection(&other.items);
        Set {
            items: both.copied().collect(),
        }
    }

    pub fn union(&self, other: &Set) -> Set {
        let any = self.items.union(&other.items);
        Set {
            items: any.copied().collect(),
        }
    }

    /// Redosled je proizvoljan, pa za uređen ispis mora i sortiranje.
    pub fn values(&self) -> Vec<u32> {
        let mut out: Vec<u32> = self.items.iter().copied().collect();
        out.sort_unstable();
        out
    }
}
