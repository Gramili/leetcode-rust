//! Gde se dve udaljene kopije istih zapisa razlikuju, a da se zapisi ne
//! šalju: heševi delova, pa heševi heševa, do jednog broja.

/// Koliko heševa sažima jedan iznad njih.
const WIDE: usize = 16;

/// Pitanje drugoj strani: njeni heševi na tim mestima jednog nivoa.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Question {
    /// Broj delova na strani koja pita. Kad nije isti, odgovora nema.
    pub parts: usize,
    pub level: usize,
    pub places: Vec<usize>,
}

/// Merkle stablo nad zapisima raspoređenim u delove.
///
/// Obe strane moraju da imaju isti broj delova, isti ključ i isti heš
/// zapisa. `DefaultHasher` nije dobar za to: ne mora da bude isti u drugoj
/// verziji Rusta.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CopyTree {
    /// `levels[0]` su delovi, a poslednji nivo je jedan broj.
    levels: Vec<Vec<u64>>,
}

impl CopyTree {
    /// Najmanje toliko delova; zaokružuje se na 16, 256, 4096...
    /// Dobar broj je onaj uz koji deo ima nekoliko desetina zapisa.
    pub fn new(parts: usize) -> Self {
        let (mut size, mut levels) = (1, Vec::new());
        while size < parts || levels.is_empty() {
            size *= WIDE;
            levels.push(size);
        }
        let mut levels: Vec<_> = levels.into_iter().rev().map(|n| vec![0; n]).collect();
        levels.push(vec![0]);
        let mut tree = Self { levels };
        for level in 1..tree.levels.len() {
            for at in 0..tree.levels[level].len() {
                tree.refresh(level, at);
            }
        }
        tree
    }

    /// Svi zapisi odjednom, bilo kojim redom: (heš ključa, heš celog zapisa).
    pub fn from_records(parts: usize, records: impl IntoIterator<Item = (u64, u64)>) -> Self {
        let mut tree = Self::new(parts);
        for (key, record) in records {
            let part = tree.part_of(key);
            let sum = &mut tree.levels[0][part];
            *sum = sum.wrapping_add(together(key, record));
        }
        for level in 1..tree.levels.len() {
            for at in 0..tree.levels[level].len() {
                tree.refresh(level, at);
            }
        }
        tree
    }

    /// U kom je delu ključ. Po ovome se posle biraju zapisi za slanje.
    pub fn part_of(&self, key: u64) -> usize {
        (mix(key) % self.levels[0].len() as u64) as usize
    }

    /// Zapis je dodat (`old` je `None`), izmenjen ili obrisan (`new` je
    /// `None`). Menja se samo put do vrha.
    pub fn change(&mut self, key: u64, old: Option<u64>, new: Option<u64>) {
        let mut at = self.part_of(key);
        // Zbir ne zavisi od reda, pa se stari zapis samo oduzme.
        let sum = &mut self.levels[0][at];
        *sum = sum.wrapping_sub(old.map_or(0, |record| together(key, record)));
        *sum = sum.wrapping_add(new.map_or(0, |record| together(key, record)));
        for level in 1..self.levels.len() {
            at /= WIDE;
            self.refresh(level, at);
        }
    }

    fn refresh(&mut self, level: usize, at: usize) {
        let below = &self.levels[level - 1][at * WIDE..(at + 1) * WIDE];
        self.levels[level][at] = below.iter().fold(0, |h, &kid| mix(h ^ kid));
    }

    /// Jedan broj za celu kopiju.
    pub fn root(&self) -> u64 {
        self.levels[self.levels.len() - 1][0]
    }

    /// Broj delova, posle zaokruživanja.
    pub fn parts(&self) -> usize {
        self.levels[0].len()
    }

    /// Odgovor drugoj strani na pitanje iz `different_parts`. `None` kad
    /// stabla nisu iste veličine, ili mesto ne postoji.
    pub fn answer(&self, question: &Question) -> Option<Vec<u64>> {
        if question.parts != self.parts() {
            return None;
        }
        let hashes = self.levels.get(question.level)?;
        let places = question.places.iter();
        places.map(|&at| hashes.get(at).copied()).collect()
    }

    /// Delovi u kojima se kopije razlikuju. `ask` pošalje pitanje drugoj
    /// strani, a ona vrati svoj `answer`; po jedno pitanje za nivo.
    /// `None` kad odgovora nema, ili ne odgovara pitanju.
    pub fn different_parts(
        &self,
        mut ask: impl FnMut(&Question) -> Option<Vec<u64>>,
    ) -> Option<Vec<usize>> {
        let mut question = Question {
            parts: self.parts(),
            level: self.levels.len(),
            places: vec![0],
        };
        while question.level > 0 && !question.places.is_empty() {
            question.level -= 1;
            let theirs = ask(&question)?;
            let Question { level, places, .. } = &mut question;
            if theirs.len() != places.len() {
                return None;
            }
            let mut other = theirs.iter();
            places.retain(|&at| other.next() != Some(&self.levels[*level][at]));
            if *level > 0 {
                // Silazi se samo ispod onih koji se razlikuju.
                let kids = |at: &usize| at * WIDE..(at + 1) * WIDE;
                *places = places.iter().flat_map(kids).collect();
            }
        }
        Some(question.places)
    }
}

fn together(key: u64, record: u64) -> u64 {
    mix(mix(key) ^ record)
}

/// Meša bitove. Otkriva slučajne razlike, ali ne i nameštene.
fn mix(x: u64) -> u64 {
    let x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
    let x = (x ^ (x >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    let x = (x ^ (x >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    x ^ (x >> 31)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{BTreeSet, HashMap};

    #[test]
    fn finds_exactly_the_changed_parts() {
        for (n, parts) in [(0, 1), (10, 16), (3_000, 200), (3_000, 5_000)] {
            let mine: HashMap<u64, u64> = (0..n).map(|k| (k, k * 7)).collect();
            let mut theirs = mine.clone();
            let mut b = CopyTree::from_records(parts, mine.clone());
            let a = CopyTree::from_records(parts, mine);
            let mut want = BTreeSet::new();
            let ask = |b: &CopyTree| a.different_parts(|question| b.answer(question));
            assert_eq!(ask(&b), Some(vec![]));
            // Izmena, brisanje i nov zapis.
            for (key, new) in [(3, Some(1)), (n / 2, None), (n + 9, Some(4))] {
                let old = theirs.get(&key).copied();
                b.change(key, old, new);
                match new {
                    Some(new) => theirs.insert(key, new),
                    None => theirs.remove(&key),
                };
                if old != new {
                    want.insert(a.part_of(key));
                }
                assert_eq!(b, CopyTree::from_records(parts, theirs.clone()));
                assert_eq!(ask(&b), Some(want.iter().copied().collect()));
            }
        }
    }

    #[test]
    fn questions_are_few() {
        let a = CopyTree::from_records(60_000, (0..1_000_000).map(|k| (k, k)));
        let mut b = a.clone();
        b.change(5, Some(5), Some(6));
        let (mut rounds, mut hashes) = (0, 0);
        let found = a.different_parts(|question| {
            rounds += 1;
            hashes += question.places.len();
            b.answer(question)
        });
        assert_eq!(found, Some(vec![a.part_of(5)]));
        assert_eq!((rounds, hashes), (5, 65));
    }

    #[test]
    fn different_sizes_are_noticed() {
        let small = CopyTree::from_records(16, [(1, 1)]);
        let big = CopyTree::from_records(256, [(1, 1)]);
        assert_eq!(big.different_parts(|q| small.answer(q)), None);
        assert_eq!(small.different_parts(|q| big.answer(q)), None);
        assert_eq!(small.different_parts(|_| Some(vec![])), None);
    }
}
