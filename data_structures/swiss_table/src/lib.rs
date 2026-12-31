//! Tri tabele puštene do sedam osmina: linearno probanje, Robin Hood i Swiss
//! table, koja osam mesta proverava jednim poređenjem.

pub mod linear;
pub mod robin_hood;
pub mod swiss;

/// Zajednički oblik, za testove i merenje.
pub trait Table {
    fn make(keys: usize) -> Self;
    fn put(&mut self, key: u64, value: u64) -> Option<u64>;
    fn find(&self, key: u64) -> Option<u64>;
    fn take(&mut self, key: u64) -> Option<u64>;
    fn count(&self) -> usize;
}

macro_rules! table {
    ($($map:ty),*) => {$(
        impl Table for $map {
            fn make(keys: usize) -> Self {
                Self::with_capacity(keys)
            }
            fn put(&mut self, key: u64, value: u64) -> Option<u64> {
                self.insert(key, value)
            }
            fn find(&self, key: u64) -> Option<u64> {
                self.get(key)
            }
            fn take(&mut self, key: u64) -> Option<u64> {
                self.remove(key)
            }
            fn count(&self) -> usize {
                self.len()
            }
        }
    )*};
}
table!(linear::Map, robin_hood::Map, swiss::Map);

#[cfg(test)]
mod tests {
    use super::{Table, linear, robin_hood, swiss};
    use std::collections::HashMap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 16) % n
        }
    }

    /// Isti niz operacija kroz našu tabelu i kroz `HashMap`.
    fn against_std<T: Table>(keys: u64, spread: u64, steps: u64) {
        let (mut ours, mut std) = (T::make(0), HashMap::new());
        let mut random = Random(11 + keys);
        for step in 0..steps {
            let key = random.below(keys).wrapping_mul(spread);
            match random.below(10) {
                0..4 => assert_eq!(ours.put(key, step), std.insert(key, step)),
                4..7 => assert_eq!(ours.take(key), std.remove(&key)),
                _ => assert_eq!(ours.find(key), std.get(&key).copied()),
            }
            assert_eq!(ours.count(), std.len());
        }
        for key in (0..keys).map(|k| k.wrapping_mul(spread)) {
            assert_eq!(ours.find(key), std.get(&key).copied());
        }
    }

    #[test]
    fn same_as_std() {
        // 12 ključeva stalno puni i prazni jednu ili dve grupe.
        for (keys, spread) in [(1, 1), (7, 1), (12, 1), (40, 1 << 20), (3_000, 1 << 32)] {
            against_std::<linear::Map>(keys, spread, 100_000);
            against_std::<robin_hood::Map>(keys, spread, 100_000);
            against_std::<swiss::Map>(keys, spread, 100_000);
        }
    }

    /// Obrnuta od množenja u `mix`, za ključeve sa željenim hešom.
    fn key_with_product(product: u64) -> u64 {
        let multiplier = 0x9E37_79B9_7F4A_7C15u64;
        let inverse = (0..6).fold(1u64, |x, _| {
            x.wrapping_mul(2u64.wrapping_sub(multiplier.wrapping_mul(x)))
        });
        product.wrapping_mul(inverse)
    }

    /// Svi ključevi u istoj grupi i sa istim bajtom: sporo, ali tačno.
    #[test]
    fn all_keys_collide() {
        fn check<T: Table>() {
            let mut table = T::make(0);
            // Donjih 20 bitova je nula, i gornja polovina takođe.
            let keys: Vec<u64> = (0..500).map(|i| key_with_product(i << 20)).collect();
            for &key in &keys {
                assert_eq!(table.put(key, key), None);
            }
            for &key in keys.iter().step_by(2) {
                assert_eq!(table.take(key), Some(key));
            }
            for (i, &key) in keys.iter().enumerate() {
                assert_eq!(table.find(key), (i % 2 == 1).then_some(key));
            }
        }
        check::<linear::Map>();
        check::<robin_hood::Map>();
        check::<swiss::Map>();
    }

    /// Popunjenost je sedam osmina, i tabela ne raste dok se ne pređe.
    #[test]
    fn exactly_full() {
        fn check<T: Table>() {
            for slots in [8, 16, 64, 1024] {
                let full = slots / 8 * 7;
                let mut table = T::make(full);
                for key in 0..full as u64 {
                    table.put(key, key);
                }
                for key in 0..2 * full as u64 {
                    assert_eq!(table.find(key), (key < full as u64).then_some(key));
                }
            }
        }
        check::<linear::Map>();
        check::<robin_hood::Map>();
        check::<swiss::Map>();
    }

    /// Poređenje osam bajtova odjednom naspram poređenja jednog po jednog.
    #[test]
    fn matching_never_misses() {
        let mut random = Random(5);
        let mut extra = 0;
        for _ in 0..200_000 {
            // Mali raspon, da pogodaka i susednih vrednosti bude mnogo.
            let bytes: [u8; 8] = std::array::from_fn(|_| random.below(4) as u8);
            let tag = random.below(4) as u8;
            let found = swiss::matching(u64::from_le_bytes(bytes), tag);
            for (i, &byte) in bytes.iter().enumerate() {
                let marked = found >> (i * 8 + 7) & 1 == 1;
                assert!(marked || byte != tag);
                if marked && byte != tag {
                    // Lažna oznaka: razlika samo u najnižem bitu, i to
                    // iznad bajta koji je i sam obeležen.
                    extra += 1;
                    assert_eq!(byte ^ tag, 1);
                    assert!(i > 0 && found >> (i * 8 - 1) & 1 == 1);
                }
            }
            // Ako obeleženih ima, najniži je uvek pravi.
            if found != 0 {
                assert_eq!(bytes[found.trailing_zeros() as usize / 8], tag);
            }
        }
        assert!(extra > 0);
    }

    /// Bajtovi punih mesta su skoro ravnomerni, pa se dva slučajna slože u
    /// oko jednom od 128 slučajeva.
    #[test]
    fn tags_are_spread_evenly() {
        let (slots, mut random) = (1 << 16, Random(9));
        let full = slots / 8 * 7;
        let mut table = swiss::Map::with_capacity(full);
        for _ in 0..full {
            table.insert(random.below(1 << 47), 0);
        }
        let mut seen = [0usize; 256];
        (0..slots).for_each(|at| seen[table.tag(at) as usize] += 1);
        assert!(seen[..128].iter().all(|&n| n > full / 128 / 2));
        assert_eq!(seen[..128].iter().sum::<usize>(), table.len());
    }

    /// Početni primer sa stranice: 13 ključeva u 16 mesta. Ključ 41 izlazi iz
    /// pune grupe, pa za njim ostaje trag, a 42 se i dalje nalazi iza njega.
    #[test]
    fn page_example() {
        fn check<T: Table>() -> T {
            let mut table = T::make(14);
            for key in [58, 33, 45, 66, 38, 41, 9, 92, 26, 32, 35, 42, 30] {
                assert_eq!(table.put(key, key), None);
            }
            assert_eq!(table.take(41), Some(41));
            assert_eq!(table.find(3), None);
            assert_eq!(table.find(42), Some(42));
            table
        }
        check::<linear::Map>();
        check::<robin_hood::Map>();
        let table = check::<swiss::Map>();
        assert_eq!(table.tag(5), 0x80);
        assert!((0..13).all(|at| at == 5 || table.tag(at) < 0x80));
        assert!((13..16).all(|at| table.tag(at) == 0xFF));
    }

    /// Bez zadate veličine tabela raste sama; uz stalan broj ključeva se
    /// posle dosta zamena jednom udvostruči, da tragovi ne bi pretegli.
    #[test]
    fn churn_does_not_grow_forever() {
        let (keys, mut table) = (768, swiss::Map::with_capacity(768));
        let slots = |table: &swiss::Map| table.slots();
        for key in 0..keys {
            table.insert(key, key);
        }
        assert_eq!(slots(&table), 1024);
        for key in 0..100 * keys {
            assert_eq!(table.remove(key), Some(key));
            assert_eq!(table.insert(key + keys, key + keys), None);
        }
        assert_eq!((slots(&table), table.len()), (2048, 768));
    }
}
