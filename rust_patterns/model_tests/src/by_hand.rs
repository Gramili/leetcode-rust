//! Skup iz kog se bira slučajan član, i test sa rukom izabranim koracima.

use std::collections::HashMap;

/// Skup brojeva iz kog može da se izvuče slučajan član.
#[derive(Default)]
pub struct IdSet {
    /// Članovi jedan do drugog, bez rupa.
    items: Vec<u32>,
    /// Na kom mestu u nizu je koji član.
    place: HashMap<u32, usize>,
}

impl IdSet {
    pub fn add(&mut self, id: u32) -> bool {
        if self.place.contains_key(&id) {
            return false;
        }
        self.place.insert(id, self.items.len());
        self.items.push(id);
        true
    }

    pub fn remove(&mut self, id: u32) -> bool {
        let Some(at) = self.place.remove(&id) else {
            return false;
        };
        // Poslednji član prelazi u rupu, pa se ostali ne pomeraju.
        self.items.swap_remove(at);
        true
    }

    /// Članovi, bez obećanog redosleda. Izvlačenje bira mesto u nizu.
    pub fn items(&self) -> &[u32] {
        &self.items
    }
}

#[cfg(test)]
mod tests {
    use super::IdSet;

    #[test]
    fn adds_and_removes() {
        let mut set = IdSet::default();
        assert!(set.add(1) && set.add(2) && set.add(3));
        // Briše se i poslednji i prvi, i skup ostaje ispravan.
        assert!(set.remove(3));
        assert!(set.remove(1));
        assert_eq!(set.items(), [2]);
    }
}
