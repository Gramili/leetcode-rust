//! Skup brojeva iz poznatog raspona, sa pitanjem „koji je sledeći član, od
//! ovog broja naviše“, na tri načina: uređen niz, van Emde Boas stablo i
//! bitovi u nivoima.

pub mod levels;
pub mod sorted;
pub mod veb;

/// Zajednički oblik, za testove i merenje. Brojevi su ispod `2^bits`.
pub trait Successor {
    fn empty(bits: u32) -> Self;
    fn add(&mut self, value: u32) -> bool;
    fn drop(&mut self, value: u32) -> bool;
    fn from(&self, from: u32) -> Option<u32>;
}

macro_rules! successor {
    ($name:ty, $bits:ident => $new:expr $(, const $n:ident)?) => {
        impl$(<const $n: u32>)? Successor for $name {
            fn empty($bits: u32) -> Self {
                $new
            }
            fn add(&mut self, value: u32) -> bool {
                self.insert(value)
            }
            fn drop(&mut self, value: u32) -> bool {
                self.remove(value)
            }
            fn from(&self, from: u32) -> Option<u32> {
                self.next(from)
            }
        }
    };
}
successor!(sorted::Sorted, _bits => Self::default());
successor!(levels::Levels<SHIFT>, bits => Self::new(bits), const SHIFT);
successor!(veb::VanEmdeBoas<BASE>, bits => Self::new(bits), const BASE);

/// Merilo: uređen skup iz standardne biblioteke.
impl Successor for std::collections::BTreeSet<u32> {
    fn empty(_: u32) -> Self {
        Self::new()
    }
    fn add(&mut self, value: u32) -> bool {
        self.insert(value)
    }
    fn drop(&mut self, value: u32) -> bool {
        self.remove(&value)
    }
    fn from(&self, from: u32) -> Option<u32> {
        self.range(from..).next().copied()
    }
}

#[cfg(test)]
mod tests {
    use super::Successor;
    use super::{levels::Levels, sorted::Sorted, veb::VanEmdeBoas};
    use std::collections::BTreeSet;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n) as u32
        }
    }

    /// Merilo je `BTreeSet`. Posle svake izmene se pita za sledećeg.
    fn against_std<S: Successor>(bits: u32, spread: u64, steps: u32) {
        let mut random = Random(0x9E37_79B9_7F4A_7C15 ^ u64::from(bits));
        let universe = 1u64 << bits;
        let (mut mine, mut std) = (S::empty(bits), BTreeSet::empty(bits));
        for step in 0..steps {
            // Najviše `spread` različitih, razbacanih po celom rasponu.
            let spread = spread.min(universe);
            let value = u64::from(random.below(spread)) * (universe / spread);
            let value = value as u32;
            // Talasi: prvo se uglavnom dodaje, pa uglavnom briše.
            let adding = step / 300 % 2 == 0;
            if random.below(10) < if adding { 7 } else { 2 } {
                assert_eq!(mine.add(value), std.add(value));
            } else {
                assert_eq!(mine.drop(value), std.drop(value));
            }
            for from in [value, random.below(universe)] {
                assert_eq!(mine.from(from), std.from(from), "{bits}: {from}");
            }
        }
        // Do praznog skupa, uvek od najmanjeg.
        while let Some(first) = std.from(0) {
            assert_eq!(mine.from(0), Some(first));
            assert!(mine.drop(first) && std.drop(first));
        }
        assert_eq!(mine.from(0), None);
    }

    fn all_ranges<S: Successor>() {
        for bits in [1, 2, 3, 4, 5, 6, 7, 8, 11, 13, 16, 20] {
            for spread in [3, 40, 700, 1 << 32] {
                against_std::<S>(bits, spread, 2_000);
            }
        }
    }

    #[test]
    fn same_as_std() {
        all_ranges::<Sorted>();
        all_ranges::<VanEmdeBoas<1>>();
        all_ranges::<VanEmdeBoas<2>>();
        all_ranges::<VanEmdeBoas<6>>();
        all_ranges::<Levels<1>>();
        all_ranges::<Levels<4>>();
        all_ranges::<Levels<6>>();
    }

    /// Ceo raspon od 32 bita, sa najmanjim i najvećim brojem.
    #[test]
    fn full_range() {
        fn run<S: Successor>() {
            let mut set = S::empty(32);
            assert_eq!(set.from(0), None);
            for value in [u32::MAX, 0, 1 << 31, 77] {
                assert!(set.add(value));
                assert!(!set.add(value));
            }
            assert_eq!(set.from(0), Some(0));
            assert_eq!(set.from(1), Some(77));
            assert_eq!(set.from(78), Some(1 << 31));
            assert_eq!(set.from((1 << 31) + 1), Some(u32::MAX));
            assert!(set.drop(u32::MAX));
            assert_eq!(set.from((1 << 31) + 1), None);
        }
        run::<Sorted>();
        run::<VanEmdeBoas<6>>();
        run::<Levels<6>>();
        against_std::<VanEmdeBoas<6>>(32, 500, 1_000);
    }

    /// Svaki podskup malog raspona i svako pitanje.
    #[test]
    fn every_small_set() {
        fn run<S: Successor>() {
            for set in 0u32..256 {
                let mut mine = S::empty(3);
                (0..8).filter(|v| set >> v & 1 == 1).for_each(|v| {
                    mine.add(v);
                });
                for from in 0..8 {
                    let expected = (from..8).find(|v| set >> v & 1 == 1);
                    assert_eq!(mine.from(from), expected);
                }
            }
        }
        run::<VanEmdeBoas<1>>();
        run::<VanEmdeBoas<2>>();
        run::<Levels<1>>();
        run::<Levels<2>>();
    }

    /// Početni primer sa stranice, u istim širinama kao na slici.
    #[test]
    fn page_example() {
        fn run<S: Successor>() -> Option<u32> {
            let mut set = S::empty(8);
            for value in [35, 3, 38, 200, 201, 44, 130] {
                set.add(value);
            }
            set.from(45)
        }
        assert_eq!(run::<Sorted>(), Some(130));
        assert_eq!(run::<VanEmdeBoas<2>>(), Some(130));
        assert_eq!(run::<Levels<4>>(), Some(130));
    }
}
