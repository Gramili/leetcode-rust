//! Koliko je različitih reči prošlo: tačno, linearno brojanje i HyperLogLog.

pub mod exact;
pub mod hyperloglog;
pub mod linear;

/// Zajednički oblik, za testove i merenje.
pub trait Distinct {
    fn add(&mut self, word: &str);
    fn count(&self) -> f64;
}

macro_rules! distinct {
    ($($name:ty),*) => {$(
        impl Distinct for $name {
            fn add(&mut self, word: &str) {
                self.add(word);
            }
            fn count(&self) -> f64 {
                self.count()
            }
        }
    )*};
}
distinct!(exact::Counter, linear::Counter, hyperloglog::Counter);

#[cfg(test)]
mod tests {
    use super::{Distinct, exact, hyperloglog, linear};
    use std::collections::HashSet;
    use std::ops::Range;

    fn feed(counter: &mut dyn Distinct, ids: Range<usize>) {
        ids.for_each(|id| counter.add(&id.to_string()));
    }

    /// Srednja relativna greška i srednje odstupanje, iz mnogo proba, svaka
    /// sa drugim rečima.
    fn error(make: impl Fn() -> Box<dyn Distinct>, n: usize, trials: usize) -> (f64, f64) {
        let (mut square, mut sum) = (0.0, 0.0);
        for trial in 0..trials {
            let mut counter = make();
            feed(&mut *counter, trial * n..(trial + 1) * n);
            let off = counter.count() / n as f64 - 1.0;
            square += off * off;
            sum += off;
        }
        ((square / trials as f64).sqrt(), sum / trials as f64)
    }

    /// Greška sa stranice: 1,04 / √m, za tri veličine.
    #[test]
    fn standard_error_is_as_promised() {
        for (index_bits, n) in [(6, 2_000), (8, 5_000), (10, 20_000)] {
            let make = || Box::new(hyperloglog::Counter::new(index_bits)) as Box<dyn Distinct>;
            let (rms, mean) = error(make, n, 200);
            let theory = 1.04 / f64::from(1 << index_bits).sqrt();
            assert!(
                (0.8..1.2).contains(&(rms / theory)),
                "{index_bits}: {rms} {theory}"
            );
            // Bez stalne naklonosti na jednu stranu.
            assert!(mean.abs() < theory / 3.0, "{index_bits}: {mean}");
        }
    }

    /// Šesnaest registara, kao na slici: greška oko četvrtine.
    #[test]
    fn sixteen_registers_are_rough_but_unbiased() {
        let make = || Box::new(hyperloglog::Counter::new(4)) as Box<dyn Distinct>;
        let (rms, _) = error(make, 1_000, 500);
        assert!((0.2..0.34).contains(&rms), "{rms}");
    }

    /// Prazan brojač bez ispravke tvrdi da je viđeno 0,673 · 16 reči.
    #[test]
    fn small_numbers_need_the_correction() {
        let mut counter = hyperloglog::Counter::new(4);
        assert!((counter.raw() - 10.768).abs() < 1e-9);
        assert_eq!(counter.count(), 0.0);
        counter.add("nar");
        assert_eq!(counter.count().round(), 1.0);
        // Sa 16.384 registra: sto reči, a sirova procena preko 11.000.
        let mut big = hyperloglog::Counter::new(14);
        feed(&mut big, 0..100);
        assert!(big.raw() > 11_000.0);
        assert!((big.count() - 100.0).abs() < 2.0);
    }

    /// Bez završnog mešanja gornji bitovi kratkih reči su skoro isti.
    #[test]
    fn plain_fnv_is_not_enough() {
        let fnv = |word: String| {
            word.bytes().fold(0xCBF2_9CE4_8422_2325u64, |h, byte| {
                (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
            })
        };
        let used: HashSet<u64> = (0..1_000).map(|id| fnv(id.to_string()) >> 54).collect();
        assert_eq!(used.len(), 16);
    }

    #[test]
    fn repeats_and_order_change_nothing() {
        let (mut one, mut two) = (hyperloglog::Counter::new(8), hyperloglog::Counter::new(8));
        feed(&mut one, 0..5_000);
        (0..5_000).rev().for_each(|id| two.add(&id.to_string()));
        feed(&mut two, 1_000..4_000);
        assert_eq!(one.count(), two.count());
    }

    /// Spojeni brojači daju isto što i jedan koji je video sve.
    #[test]
    fn merge_is_the_same_as_together() {
        let make = || hyperloglog::Counter::new(10);
        let (mut all, mut a, mut b) = (make(), make(), make());
        feed(&mut all, 0..9_000);
        feed(&mut a, 0..6_000);
        feed(&mut b, 4_000..9_000);
        a.merge(&b);
        assert_eq!(a.count(), all.count());

        let make = || linear::Counter::new(1 << 14);
        let (mut all, mut a, mut b) = (make(), make(), make());
        feed(&mut all, 0..9_000);
        feed(&mut a, 0..6_000);
        feed(&mut b, 4_000..9_000);
        a.merge(&b);
        assert_eq!(a.count(), all.count());

        let (mut a, mut b) = (exact::Counter::default(), exact::Counter::default());
        feed(&mut a, 0..6_000);
        feed(&mut b, 4_000..9_000);
        a.merge(&b);
        assert_eq!(a.count(), 9_000.0);
    }

    /// Puna bitmapa: dvaput više reči, a isti odgovor.
    #[test]
    fn linear_counting_saturates() {
        let mut counter = linear::Counter::new(64);
        feed(&mut counter, 0..2_000);
        let full = counter.count();
        feed(&mut counter, 2_000..4_000);
        assert_eq!(counter.count(), full);
        assert_eq!(full.round(), 266.0);
    }

    /// Brojevi sa stranice: isti heš i isti račun kao u animaciji.
    #[test]
    fn page_example() {
        let hundred: Vec<usize> = [7, 12, 7, 30, 12].into_iter().chain(1..101).collect();
        let lucky: Vec<usize> = [1171].into_iter().chain(1..41).collect();
        for (ids, want) in [
            (hundred, [100.0, 93.0, 76.0]),
            (vec![5, 9, 5, 9, 14, 5, 21, 14, 9], [4.0, 4.0, 5.0]),
            ((1..401).collect(), [400.0, 266.0, 416.0]),
            (lucky, [41.0, 40.0, 40.0]),
        ] {
            let mut counters: [Box<dyn Distinct>; 3] = [
                Box::new(exact::Counter::default()),
                Box::new(linear::Counter::new(64)),
                Box::new(hyperloglog::Counter::new(4)),
            ];
            for counter in &mut counters {
                ids.iter().for_each(|id| counter.add(&id.to_string()));
            }
            assert_eq!(counters.map(|counter| counter.count().round()), want);
        }
    }
}
