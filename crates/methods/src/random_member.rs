//! Slučajan član skupa koji se menja, a svaki ima istu šansu.

use std::collections::HashMap;
use std::collections::hash_map::{Entry, RandomState};
use std::hash::{BuildHasher, Hash};

/// Svi članovi su u nizu bez rupa, a mapa za svakog zna mesto.
/// Dodavanje, brisanje i izbor su O(1) u proseku.
#[derive(Debug, Clone)]
pub struct RandomSet<T> {
    members: Vec<T>,
    place: HashMap<T, usize>,
}

impl<T> Default for RandomSet<T> {
    fn default() -> Self {
        Self {
            members: Vec::new(),
            place: HashMap::new(),
        }
    }
}

impl<T: Hash + Eq + Clone> RandomSet<T> {
    /// `false` ako član već postoji.
    pub fn insert(&mut self, member: T) -> bool {
        let Entry::Vacant(spot) = self.place.entry(member) else {
            return false;
        };
        self.members.push(spot.key().clone());
        spot.insert(self.members.len() - 1);
        true
    }

    /// `false` ako ga nije bilo. Redosled ostalih se menja.
    pub fn remove(&mut self, member: &T) -> bool {
        let Some(hole) = self.place.remove(member) else {
            return false;
        };
        self.members.swap_remove(hole);
        // Poslednji je prešao u rupu. Ako je obrisan baš on, nema koga.
        if let Some(place) = self.members.get(hole).and_then(|m| self.place.get_mut(m)) {
            *place = hole;
        }
        true
    }

    pub fn contains(&self, member: &T) -> bool {
        self.place.contains_key(member)
    }

    /// `below(n)` daje slučajan broj manji od n: iz paketa, ili `Random`.
    pub fn pick(&self, below: impl FnOnce(usize) -> usize) -> Option<&T> {
        (!self.members.is_empty()).then(|| &self.members[below(self.members.len())])
    }

    /// Svi članovi, bez određenog reda.
    pub fn members(&self) -> &[T] {
        &self.members
    }
}

/// Slučajni brojevi bez spoljnog paketa (SplitMix64). Za izbor servera ili
/// zapisa; nikad za lozinke, ključeve i nagradne igre.
#[derive(Debug, Clone)]
pub struct Random(u64);

impl Random {
    /// Isto seme daje iste izbore, što treba testovima.
    pub fn with_seed(seed: u64) -> Self {
        Self(seed)
    }

    /// Seme od sistema: `RandomState` dobija slučajne ključeve.
    pub fn from_system() -> Self {
        Self(RandomState::new().hash_one(0))
    }

    /// Broj od 0 do n - 1, svaki sa istom šansom; n ne sme da bude 0.
    pub fn below(&mut self, n: usize) -> usize {
        assert!(n > 0, "nema iz čega da se bira");
        let n = n as u64;
        loop {
            self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.0;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            // Gornja polovina proizvoda je već manja od n. Višak koji ne
            // može ravno da se podeli na n izvlači se ponovo.
            let wide = u128::from(z) * u128::from(n);
            let low = wide as u64;
            if low >= n || low >= n.wrapping_neg() % n {
                return (wide >> 64) as usize;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn removing_the_last_one_works() {
        let mut set = RandomSet::default();
        assert_eq!(set.pick(|_| 0), None);
        assert!(set.insert("a") && set.insert("b") && !set.insert("a"));
        assert!(set.remove(&"b") && !set.remove(&"b"));
        assert_eq!(set.pick(|n| n - 1), Some(&"a"));
        assert!(set.remove(&"a") && set.members().is_empty());
    }

    #[test]
    fn matches_a_plain_set() {
        let (mut set, mut plain) = (RandomSet::default(), HashSet::new());
        let mut random = Random::with_seed(3);
        for _ in 0..20_000 {
            let member = random.below(60);
            if random.below(2) == 0 {
                assert_eq!(set.insert(member), plain.insert(member));
            } else {
                assert_eq!(set.remove(&member), plain.remove(&member));
            }
            assert_eq!(set.contains(&member), plain.contains(&member));
            assert_eq!(
                (set.members.len(), set.place.len()),
                (plain.len(), plain.len())
            );
            assert!(
                set.members
                    .iter()
                    .enumerate()
                    .all(|(i, m)| set.place[m] == i)
            );
            let picked = set.pick(|n| random.below(n));
            assert!(picked.is_none_or(|m| plain.contains(m)));
        }
    }

    /// Posle brisanja iz sredine svako i dalje ima istu šansu.
    #[test]
    fn everyone_has_the_same_chance() {
        let (mut set, mut random) = (RandomSet::default(), Random::with_seed(9));
        (0..20).for_each(|m| assert!(set.insert(m)));
        (0..20).step_by(2).for_each(|m| assert!(set.remove(&m)));
        let mut times = [0i32; 20];
        for _ in 0..100_000 {
            times[*set.pick(|n| random.below(n)).unwrap()] += 1;
        }
        for (member, &times) in times.iter().enumerate() {
            let expected = if member % 2 == 0 { 0 } else { 10_000 };
            assert!((times - expected).abs() < 500, "{member}: {times}");
        }
    }
}
