//! Skup osobina iz poznatog spiska kao bitovi jednog broja.

use std::collections::HashMap;
use std::hash::Hash;

/// Skup od najviše 64 osobine. `Copy`, osam bajtova, bez zauzimanja memorije.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub struct Set(pub u64);

impl Set {
    /// Bar jedna zajednička osobina.
    pub fn overlaps(self, other: Set) -> bool {
        self.0 & other.0 != 0
    }

    /// Ima sve što se traži; prazan zahtev ispunjava svako.
    pub fn has_all(self, wanted: Set) -> bool {
        self.0 & wanted.0 == wanted.0
    }

    /// Šta od traženog nedostaje.
    pub fn missing(self, wanted: Set) -> Set {
        Set(wanted.0 & !self.0)
    }

    pub fn len(self) -> u32 {
        self.0.count_ones()
    }

    pub fn is_empty(self) -> bool {
        self.0 == 0
    }
}

/// Koja osobina je koji bit. Mesto u spisku je broj bita, pa se spisak sme samo
/// dopunjavati na kraju kad se brojevi negde čuvaju.
#[derive(Clone, Debug)]
pub struct Labels<T> {
    names: Vec<T>,
    bits: HashMap<T, u32>,
}

impl<T: Eq + Hash + Clone> Labels<T> {
    /// `None` ako ih je više od 64 ili se neka ponavlja.
    pub fn new(names: Vec<T>) -> Option<Self> {
        let bits: HashMap<T, u32> = names.iter().cloned().zip(0..).collect();
        (names.len() <= 64 && bits.len() == names.len()).then_some(Self { names, bits })
    }

    /// Skup zadatih osobina, ili prva koja nije na spisku.
    pub fn set<'a>(&self, wanted: impl IntoIterator<Item = &'a T>) -> Result<Set, &'a T> {
        wanted.into_iter().try_fold(Set::default(), |set, name| {
            let bit = self.bits.get(name).ok_or(name)?;
            Ok(Set(set.0 | 1u64 << bit))
        })
    }

    /// Nazivi osobina iz skupa, redom sa spiska.
    pub fn names(&self, set: Set) -> impl Iterator<Item = &T> {
        let has = move |i: usize| set.0 >> i & 1 == 1;
        self.names
            .iter()
            .enumerate()
            .filter_map(move |(i, name)| has(i).then_some(name))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn answers_like_hash_sets() {
        let labels = Labels::new((0..64).collect::<Vec<u32>>()).unwrap();
        let mut seed = 9u64;
        for _ in 0..500 {
            let mut some = || {
                (0..6)
                    .map(|_| {
                        seed ^= seed << 13;
                        seed ^= seed >> 7;
                        seed ^= seed << 17;
                        (seed % 64) as u32
                    })
                    .collect::<HashSet<u32>>()
            };
            let (a, b) = (some(), some());
            let (x, y) = (labels.set(&a).unwrap(), labels.set(&b).unwrap());
            assert_eq!(x.overlaps(y), !a.is_disjoint(&b));
            assert_eq!(x.has_all(y), a.is_superset(&b));
            assert_eq!(x.len() as usize, a.len());
            let missing: HashSet<u32> = labels.names(x.missing(y)).copied().collect();
            assert_eq!(missing, b.difference(&a).copied().collect());
        }
    }

    #[test]
    fn rejects_what_it_cannot_hold() {
        assert!(Labels::new((0..65).collect::<Vec<u32>>()).is_none());
        assert!(Labels::new(vec!["read", "read"]).is_none());
        let labels = Labels::new(vec!["read", "write"]).unwrap();
        assert_eq!(labels.set(&["read", "delete"]), Err(&"delete"));
        let nothing = labels.set(&[]).unwrap();
        assert!(nothing.is_empty() && nothing.has_all(nothing) && !nothing.overlaps(nothing));
    }
}
