//! Bloom filter od nule: skup koji ne pamti šta je u njemu.

pub mod blocked;
pub mod bloom;
pub mod exact;

#[cfg(test)]
mod tests {
    use super::{blocked, bloom, exact};

    fn word(number: u64) -> String {
        format!("reč {}", number.wrapping_mul(0x9E37_79B9_7F4A_7C15))
    }

    /// Koliko od 100.000 reči kojih nema dobije odgovor „možda“.
    fn false_positives(contains: impl Fn(&str) -> bool) -> f64 {
        let hits = (1 << 30..(1 << 30) + 100_000).filter(|&i| contains(&word(i)));
        hits.count() as f64 / 100_000.0
    }

    /// Dodata reč nikad ne dobije „ne“, a lažnih ima koliko i po formuli.
    #[test]
    fn never_a_false_negative() {
        let n = 20_000;
        for (bits, k) in [(6, 4), (10, 7), (16, 11)] {
            let mut set = exact::Seen::default();
            let mut filter = bloom::Filter::new(n * bits, k);
            let mut small = blocked::Filter::new(n * bits, k as u32);
            for i in 0..n as u64 {
                set.insert(&word(i));
                filter.insert(&word(i));
                small.insert(&word(i));
            }
            for i in 0..n as u64 {
                assert!(set.contains(&word(i)));
                assert!(filter.contains(&word(i)));
                assert!(small.contains(&word(i)));
            }
            assert_eq!(false_positives(|w| set.contains(w)), 0.0);
            let (k, bits) = (k as f64, bits as f64);
            let theory = (1.0 - (-k / bits).exp()).powf(k);
            let real = false_positives(|w| filter.contains(w));
            assert!(
                (real - theory).abs() < theory * 0.3 + 0.0005,
                "{real} {theory}"
            );
            assert!(false_positives(|w| small.contains(w)) > real);
        }
    }

    /// Početni primer sa stranice: svaki filter greši na drugoj reči.
    #[test]
    fn page_example() {
        let mut filter = bloom::Filter::new(64, 3);
        let mut small = blocked::Filter::new(64, 3);
        for w in ["jabuka", "kruska", "sljiva", "visnja", "malina", "mango"] {
            filter.insert(w);
            small.insert(w);
        }
        let ask = ["malina", "orah", "avokado", "dunja"];
        assert_eq!(ask.map(|w| filter.contains(w)), [true, true, false, false]);
        assert_eq!(ask.map(|w| small.contains(w)), [true, false, true, false]);
    }

    /// Prepun filter na sve odgovara „možda“.
    #[test]
    fn an_overfull_filter_says_maybe_to_everything() {
        let mut filter = bloom::Filter::new(64, 3);
        (0..1_000).for_each(|i| filter.insert(&word(i)));
        assert_eq!(false_positives(|w| filter.contains(w)), 1.0);
    }
}
