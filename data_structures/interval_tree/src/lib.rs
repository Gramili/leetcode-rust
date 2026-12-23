//! Koji se termini preklapaju sa zadatim, dok se termini dodaju: spisak,
//! uređen niz sa najvećim krajem do svakog mesta, i interval tree.

pub mod scan;
pub mod sorted;
pub mod tree;

type Term = (u32, u32);

/// Zajednički oblik, za testove i merenje.
pub trait Overlaps {
    fn from_list(terms: Vec<Term>) -> Self;
    fn add(&mut self, term: Term);
    fn overlapping(&self, from: u32, to: u32) -> Vec<Term>;
}

macro_rules! overlaps {
    ($($name:ty, $make:expr;)*) => {$(
        impl Overlaps for $name {
            fn from_list(terms: Vec<Term>) -> Self {
                $make(terms)
            }
            fn add(&mut self, term: Term) {
                self.add(term);
            }
            fn overlapping(&self, from: u32, to: u32) -> Vec<Term> {
                self.overlapping(from, to)
            }
        }
    )*};
}
overlaps!(
    scan::Terms, one_by_one;
    sorted::Terms, sorted::Terms::from;
    tree::Terms, one_by_one;
);

fn one_by_one<T: Default + Overlaps>(terms: Vec<Term>) -> T {
    let mut all = T::default();
    for term in terms {
        all.add(term);
    }
    all
}

#[cfg(test)]
mod tests {
    use super::{Overlaps, Term, one_by_one, scan, sorted, tree};
    use std::collections::BTreeMap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u32) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % u64::from(n)) as u32
        }
        /// Kratak termin, a svaki deseti ume da bude veoma dugačak.
        fn term(&mut self, span: u32) -> Term {
            let start = self.below(span);
            let longest = if self.below(10) == 0 { span } else { 8 };
            (start, start + 1 + self.below(longest))
        }
    }

    /// Merilo ide minut po minut: preklapaju se ako imaju zajednički minut.
    fn share_a_minute(a: Term, b: Term) -> bool {
        (a.0..a.1).any(|minute| (b.0..b.1).contains(&minute))
    }

    fn against_minutes<T: Overlaps + Default>(seed: u64, span: u32, count: usize) {
        let mut random = Random(seed);
        let (mut mine, mut all) = (T::default(), Vec::new());
        assert!(mine.overlapping(0, span).is_empty());
        for _ in 0..count {
            let term = random.term(span);
            mine.add(term);
            all.push(term);
            let ask = random.term(span);
            let mut expected = all.clone();
            expected.retain(|&term| share_a_minute(term, ask));
            expected.sort_unstable();
            let mut found = mine.overlapping(ask.0, ask.1);
            found.sort_unstable();
            assert_eq!(found, expected, "{ask:?}");
        }
    }

    #[test]
    fn same_as_minute_by_minute() {
        for seed in 1..=5 {
            for span in [3, 20, 200] {
                against_minutes::<scan::Terms>(seed, span, 120);
                against_minutes::<sorted::Terms>(seed, span, 120);
                against_minutes::<tree::Terms>(seed, span, 120);
            }
        }
    }

    /// Uređen niz i stablo vraćaju termine po početku, a sve odjednom daje
    /// isto što i jedan po jedan.
    #[test]
    fn ordered_and_built_at_once() {
        let mut random = Random(5);
        for n in 0..150 {
            let terms: Vec<Term> = (0..n).map(|_| random.term(300)).collect();
            let at_once = sorted::Terms::from_list(terms.clone());
            let slow: sorted::Terms = one_by_one(terms.clone());
            let tree = tree::Terms::from_list(terms);
            for _ in 0..20 {
                let (from, to) = random.term(300);
                let found = at_once.overlapping(from, to);
                assert!(found.is_sorted());
                assert_eq!(found, slow.overlapping(from, to));
                assert_eq!(found, tree.overlapping(from, to));
            }
        }
    }

    /// Dodir nije preklapanje.
    #[test]
    fn touching_is_free() {
        fn check<T: Overlaps + Default>() {
            let mut all = T::default();
            all.add((9, 10));
            all.add((11, 12));
            assert!(all.overlapping(10, 11).is_empty());
            assert_eq!(all.overlapping(9, 12).len(), 2);
            assert_eq!(all.overlapping(11, 12), [(11, 12)]);
        }
        check::<scan::Terms>();
        check::<sorted::Terms>();
        check::<tree::Terms>();
    }

    /// Uzlazno, silazno i isti termin mnogo puta: stablo ostaje nisko, inače
    /// bi rekurzija kroz sto hiljada nivoa prepunila stack.
    #[test]
    fn hard_orders_stay_shallow() {
        const N: u32 = 100_000;
        let mut up = tree::Terms::default();
        let mut down = tree::Terms::default();
        let mut same = tree::Terms::default();
        for i in 0..N {
            up.add((i, i + 1));
            down.add((N - i, N - i + 1));
            same.add((7, 9));
        }
        assert_eq!(up.overlapping(500, 503).len(), 3);
        assert_eq!(down.overlapping(500, 503).len(), 3);
        assert_eq!(same.overlapping(8, 9).len(), N as usize);
        assert!(same.overlapping(9, 10).is_empty());
    }

    /// Tvrdnja iz taba „Dublje“: za pitanje „ima li ijedan“ dovoljan je jedan
    /// silazak. Uređen niz je ovde stablo, a sredina svakog dela je koren.
    #[test]
    fn one_descent_finds_first() {
        fn last(part: &[Term]) -> u32 {
            part.iter().map(|term| term.1).max().unwrap_or(0)
        }
        let mut random = Random(11);
        for n in 0..120 {
            let mut terms: Vec<Term> = (0..n).map(|_| random.term(150)).collect();
            terms.sort_unstable();
            for _ in 0..40 {
                let (from, to) = random.term(150);
                let (mut part, mut found, mut steps) = (&terms[..], None, 0);
                while !part.is_empty() {
                    steps += 1;
                    let mid = part.len() / 2;
                    if last(&part[..mid]) > from {
                        part = &part[..mid];
                    } else if part[mid].0 < to && part[mid].1 > from {
                        found = Some(part[mid]);
                        break;
                    } else {
                        part = &part[mid + 1..];
                    }
                }
                let overlaps = |term: &&Term| term.0 < to && term.1 > from;
                assert_eq!(found, terms.iter().find(overlaps).copied());
                assert!(steps <= 7);
            }
        }
    }

    /// Kad se termini međusobno ne preklapaju, dovoljan je `BTreeMap`: jedini
    /// koji može da smeta je poslednji koji počinje pre kraja novog.
    #[test]
    fn map_is_enough_without_overlaps() {
        let mut random = Random(3);
        let (mut calendar, mut all) = (BTreeMap::new(), tree::Terms::default());
        let mut accepted = 0;
        for _ in 0..5_000 {
            let start = random.below(20_000);
            let end = start + 1 + random.below(30);
            let previous = calendar.range(..end).next_back();
            let free = previous.is_none_or(|(_, &last)| last <= start);
            assert_eq!(free, all.overlapping(start, end).is_empty());
            if free {
                calendar.insert(start, end);
                all.add((start, end));
                accepted += 1;
            }
        }
        assert!((500..4_500).contains(&accepted));
    }

    /// Čvor stabla zauzima četiri puta više od termina, bez rezerve u `Vec`-u.
    #[test]
    fn sizes() {
        struct Node {
            _term: Term,
            _last: u32,
            _height: u32,
            _kids: [usize; 2],
        }
        assert_eq!(size_of::<Term>(), 8);
        assert_eq!(size_of::<Node>(), 32);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<T: Overlaps + Default>() -> [Vec<Term>; 2] {
            let mut all = T::default();
            let early = [
                (15, 17),
                (12, 13),
                (9, 11),
                (18, 19),
                (8, 9),
                (7, 20),
                (10, 12),
            ];
            for term in early {
                all.add(term);
            }
            let mut first = all.overlapping(12, 14);
            all.add((13, 14));
            all.add((9, 10));
            let mut second = all.overlapping(16, 18);
            first.sort_unstable();
            second.sort_unstable();
            [first, second]
        }
        let expected = [vec![(7, 20), (12, 13)], vec![(7, 20), (15, 17)]];
        assert_eq!(run::<scan::Terms>(), expected);
        assert_eq!(run::<sorted::Terms>(), expected);
        assert_eq!(run::<tree::Terms>(), expected);
    }
}
