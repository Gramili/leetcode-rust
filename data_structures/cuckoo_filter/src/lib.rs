//! Približan skup iz kog može i da se briše: Bloom filter sa brojačima i
//! cuckoo filter. `plain` je običan Bloom filter, bez brisanja, za merenje.

pub mod counting;
pub mod cuckoo;

/// Običan Bloom filter, sa istim hešom i istim biranjem mesta.
pub mod plain {
    fn hash(word: &str) -> u64 {
        let start = 0xCBF2_9CE4_8422_2325;
        let mut h: u64 = word.bytes().fold(start, |h, byte| {
            (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
        });
        h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
        h ^ (h >> 32)
    }

    pub struct Filter {
        words: Vec<u64>,
        k: u64,
    }

    impl Filter {
        pub fn new(bits: usize, k: u64) -> Self {
            Self {
                words: vec![0; bits.div_ceil(64).max(1)],
                k: k.clamp(1, 64),
            }
        }

        fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {
            let (h, all) = (hash(word), self.words.len() as u64 * 64);
            let step = (h >> 32) | 1;
            (0..self.k).map(move |i| ((h % all + i * step) % all) as usize)
        }

        pub fn insert(&mut self, word: &str) {
            for at in self.places(word) {
                self.words[at / 64] |= 1 << (at % 64);
            }
        }

        pub fn contains(&self, word: &str) -> bool {
            self.places(word)
                .all(|at| self.words[at / 64] >> (at % 64) & 1 == 1)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{counting, cuckoo, plain};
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

    /// Dodavanja i brisanja uporedo sa tačnim skupom. Briše se samo ono što je
    /// unutra, i tada „ne“ ne sme nikad da bude pogrešno.
    macro_rules! never_a_wrong_no {
        ($filter:expr, $insert:expr) => {{
            let (mut filter, mut exact) = ($filter, HashMap::<String, u32>::new());
            let mut random = Random(77);
            for _ in 0..100_000 {
                let word = format!("rec{}", random.below(900));
                let inside = exact.get(&word).copied().unwrap_or(0);
                match random.below(3) {
                    // Ista reč najviše dvaput, da brojač ne stigne do kraja.
                    0 if inside < 2 => {
                        if $insert(&mut filter, &word) {
                            *exact.entry(word).or_default() += 1;
                        }
                    }
                    1 if inside > 0 => {
                        assert!(filter.remove(&word));
                        *exact.get_mut(&word).unwrap() -= 1;
                    }
                    _ => assert!(inside == 0 || filter.contains(&word)),
                }
            }
            for (word, times) in &exact {
                assert!(*times == 0 || filter.contains(word));
            }
            // Kad se sve izbriše, filter je prazan, a ne samo skoro prazan.
            for (word, times) in &exact {
                (0..*times).for_each(|_| assert!(filter.remove(word)));
            }
            assert!((0..2_000).all(|i| !filter.contains(&format!("rec{i}"))));
        }};
    }

    #[test]
    fn deleting_never_breaks_others() {
        let add = |filter: &mut counting::Filter, word: &str| {
            filter.insert(word);
            true
        };
        never_a_wrong_no!(counting::Filter::new(8_192, 4), add);
        never_a_wrong_no!(
            cuckoo::Filter::<4>::new(2_048, 12),
            |f: &mut cuckoo::Filter<4>, w: &str| f.insert(w)
        );
        // Premali filter: mnoga dodavanja ne uspeju, a ništa se ne izgubi.
        never_a_wrong_no!(
            cuckoo::Filter::<4>::new(256, 12),
            |f: &mut cuckoo::Filter<4>, w: &str| f.insert(w)
        );
        never_a_wrong_no!(
            cuckoo::Filter::<2>::new(64, 4),
            |f: &mut cuckoo::Filter<2>, w: &str| f.insert(w)
        );
    }

    /// Dodaje dok prvo dodavanje ne uspe; vraća popunjenost.
    fn full<const SLOTS: usize>(places: usize, seed: u64) -> f64 {
        let mut filter = cuckoo::Filter::<SLOTS>::new(places, 16);
        let mut added = 0;
        while filter.insert(&format!("{seed}/{added}")) {
            added += 1;
        }
        // Neuspelo dodavanje ništa nije izbacilo.
        assert!((0..added).all(|i| filter.contains(&format!("{seed}/{i}"))));
        added as f64 / filter.places() as f64
    }

    /// Koliko se napuni pre prvog neuspeha zavisi od broja mesta u kanti.
    #[test]
    fn how_full_it_gets() {
        let places = 1 << 15;
        for seed in 0..5 {
            let one = full::<1>(places, seed);
            let two = full::<2>(places, seed);
            let four = full::<4>(places, seed);
            let eight = full::<8>(places, seed);
            assert!((0.40..0.60).contains(&one), "{one}");
            assert!((0.65..0.80).contains(&two), "{two}");
            assert!((0.94..0.98).contains(&four), "{four}");
            assert!(eight > 0.98, "{eight}");
        }
    }

    fn close(measured: f64, expected: f64) {
        let ratio = measured / expected;
        assert!((0.75..1.25).contains(&ratio), "{measured} {expected}");
    }

    /// Udeo lažnih „možda“ na 65.536 mesta, naspram formule 2·4·a / 2^bitova.
    #[test]
    fn wrong_maybes_match_the_formula() {
        let (places, words) = (1 << 16, 61_440);
        for bits in [8, 12] {
            let mut filter = cuckoo::Filter::<4>::new(places, bits);
            assert!((0..words).all(|i| filter.insert(&format!("w{i}"))));
            let asked = (0..1_000_000).filter(|i| filter.contains(&format!("x{i}")));
            let load = words as f64 / places as f64;
            let expected = 8.0 * load / f64::from(1 << bits);
            close(asked.count() as f64 / 1e6, expected);
        }
    }

    /// Isto za brojače i običan filter: (1 − e^(−kn/m))^k.
    #[test]
    fn wrong_maybes_with_counters() {
        let (words, k) = (10_000, 4);
        let mut counting = counting::Filter::new(80_000, k);
        let mut plain = plain::Filter::new(80_000, k);
        for i in 0..words {
            counting.insert(&format!("w{i}"));
            plain.insert(&format!("w{i}"));
        }
        let ones = 1.0 - (-(k as f64) * f64::from(words) / 80_000.0).exp();
        let asked: Vec<String> = (0..300_000).map(|i| format!("x{i}")).collect();
        let wrong = asked.iter().filter(|w| counting.contains(w)).count();
        let same = asked.iter().filter(|w| plain.contains(w)).count();
        close(wrong as f64 / 300_000.0, ones.powi(k as i32));
        // Brojač je veći od nule tačno tamo gde bi bit bio 1.
        assert!(wrong.abs_diff(same) < wrong / 10);
    }

    /// Brisanje reči koja nije dodata, a liči: strada tuđ otisak.
    #[test]
    fn deleting_a_stranger_breaks_a_member() {
        let mut filter = cuckoo::Filter::<4>::new(64, 4);
        filter.insert("jabuka");
        let mut names = (0..).map(|i| format!("x{i}"));
        let stranger = names.find(|word| filter.contains(word)).unwrap();
        assert!(filter.remove(&stranger));
        assert!(!filter.contains("jabuka"));
        // Isto sa brojačima.
        let mut filter = counting::Filter::new(16, 2);
        filter.insert("jabuka");
        let mut names = (0..).map(|i| format!("x{i}"));
        let stranger = names.find(|word| filter.contains(word)).unwrap();
        assert!(filter.remove(&stranger));
        assert!(!filter.contains("jabuka"));
    }

    /// Ista reč staje najviše 2 · 4 puta, jer svi primerci idu u iste kante.
    #[test]
    fn the_same_word_many_times() {
        let mut filter = cuckoo::Filter::<4>::new(1 << 10, 16);
        let added = (0..100).filter(|_| filter.insert("jabuka")).count();
        assert_eq!(added, 8);
        let removed = (0..100).filter(|_| filter.remove("jabuka")).count();
        assert_eq!(removed, 8);
        assert!(!filter.contains("jabuka"));
    }

    /// Pun brojač se više ne smanjuje, pa reč ostaje „možda“ zauvek.
    #[test]
    fn a_full_counter_stays_full() {
        let mut filter = counting::Filter::new(64, 3);
        (0..20).for_each(|_| filter.insert("jabuka"));
        (0..20).for_each(|_| assert!(filter.remove("jabuka")));
        assert!(filter.contains("jabuka"));
    }
}
