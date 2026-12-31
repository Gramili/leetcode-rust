//! Svi prosti brojevi do granice: probno deljenje, sito sa bajtom po broju,
//! neparni u bitovima, i sito po segmentima.

pub mod full_table;
pub mod odd_bits;
pub mod segmented;
pub mod trial_division;

pub type Counter = fn(usize) -> usize;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Counter); 4] = [
    ("trial_division", trial_division::count),
    ("full_table", full_table::count),
    ("odd_bits", odd_bits::count),
    ("segmented", segmented::count),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn is_prime(m: usize) -> bool {
        m > 1 && (2..m).all(|d| !m.is_multiple_of(d))
    }

    /// Svaka granica do 1.200, prema proveri svih delilaca.
    #[test]
    fn every_small_limit() {
        let mut expected = 0;
        for n in 0..=1200 {
            expected += usize::from(is_prime(n));
            for (name, count) in SOLUTIONS {
                assert_eq!(count(n), expected, "{name}: n={n}");
            }
        }
    }

    /// Poznate vrednosti funkcije koja broji proste.
    #[test]
    fn known_counts() {
        assert_eq!(full_table::count(50), 15); // početni primer stranice
        for (n, expected) in [(100, 25), (10_000, 1_229), (1_000_000, 78_498)] {
            for (name, count) in SOLUTIONS {
                assert_eq!(count(n), expected, "{name}: n={n}");
            }
        }
        for count in [odd_bits::count, segmented::count] {
            assert_eq!(count(10_000_000), 664_579);
        }
        assert_eq!(segmented::count(100_000_000), 5_761_455);
    }

    /// Granica je kvadrat prostog broja: poslednji umnožak je baš ona.
    #[test]
    fn squares_of_primes() {
        for p in [2usize, 3, 5, 7, 11, 13, 101, 727, 997] {
            for n in [p * p - 1, p * p, p * p + 1] {
                let expected = full_table::count(n);
                assert_eq!(trial_division::count(n), expected);
                assert_eq!(odd_bits::count(n), expected);
                assert_eq!(segmented::count(n), expected);
            }
            assert_eq!(full_table::count(p * p), full_table::count(p * p - 1));
        }
    }

    /// Svaka dužina segmenta daje isto, i kad umnožak preskoči ceo segment.
    #[test]
    fn any_block_length() {
        for bytes in [1, 2, 3, 5, 8, 64, 1000] {
            for n in (0..3000).step_by(7).chain([65_535, 65_536, 65_537]) {
                let got = segmented::count_in_blocks(n, bytes);
                assert_eq!(got, odd_bits::count(n), "n={n}, bytes={bytes}");
            }
        }
        // Baš na ivici segmenta od 32 KB, i broj pre i posle nje.
        let edge = 32 * 1024 * 8 * 2;
        for n in edge - 3..=edge + 3 {
            assert_eq!(segmented::count(n), full_table::count(n), "n={n}");
        }
    }

    /// Koliko precrtavanja: pravilo p², i koliko bi ih bilo od 2p.
    fn writes(n: usize, from_square: bool) -> usize {
        let mut crossed = vec![false; n + 1];
        let mut count = 0;
        for p in 2..=n.isqrt() {
            if !crossed[p] {
                let from = if from_square { p * p } else { 2 * p };
                for m in (from..=n).step_by(p) {
                    crossed[m] = true;
                    count += 1;
                }
            }
        }
        count
    }

    /// Brojke iz teksta.
    #[test]
    fn write_counts() {
        assert_eq!(writes(50, true), 24 + 14 + 6 + 1);
        assert_eq!(writes(50, false), 24 + 15 + 9 + 6);
        let million = writes(1_000_000, true);
        assert!((2_100_000..2_150_000).contains(&million), "{million}");
        let more = writes(1_000_000, false);
        assert!((2_190_000..2_200_000).contains(&more), "{more}");
    }

    /// Zbir 1/p po prostima raste kao log log n: jedva preko 2 za hiljadu.
    #[test]
    fn sum_of_reciprocals() {
        let sum = |limit: usize| -> f64 {
            (2..=limit)
                .filter(|&p| is_prime(p))
                .map(|p| 1.0 / p as f64)
                .sum()
        };
        assert_eq!(format!("{:.2} {:.2}", sum(100), sum(1000)), "1.80 2.20");
        assert_eq!(format!("{:.2}", sum(31_622)), "2.60");
    }

    /// Deljenja probnog postupka: ukupno, i koliko ih nađe činilac.
    #[test]
    fn division_counts() {
        let divisions = |n: usize| {
            let primes: Vec<usize> = (2..=n.isqrt()).filter(|&p| is_prime(p)).collect();
            let (mut all, mut useful) = (0, 0);
            for m in 2..=n {
                for &p in primes.iter().take_while(|&&p| p * p <= m) {
                    all += 1;
                    if m % p == 0 {
                        useful += 1;
                        break;
                    }
                }
            }
            (all, useful)
        };
        assert_eq!(divisions(50), (78, 34));
        let (all, useful) = divisions(1_000_000);
        assert_eq!(useful, 1_000_000 - 1 - 78_498);
        assert_eq!(all, 13_927_402);
    }

    /// Najmanji činilac svakog broja, iz taba „Dublje“.
    fn least_factors(n: usize) -> Vec<u32> {
        let mut least = vec![0u32; n + 1];
        let mut primes: Vec<usize> = Vec::new();
        for m in 2..=n {
            if least[m] == 0 {
                least[m] = m as u32;
                primes.push(m);
            }
            for &p in &primes {
                if p > least[m] as usize || p * m > n {
                    break;
                }
                least[p * m] = p as u32;
            }
        }
        least
    }

    #[test]
    fn factoring_with_least_factors() {
        let least = least_factors(20_000);
        for m in 2..=20_000usize {
            let (mut rest, mut product, mut before) = (m, 1, 0);
            while rest > 1 {
                let p = least[rest] as usize;
                assert!(p >= before && m.is_multiple_of(p));
                (rest, product, before) = (rest / p, product * p, p);
            }
            assert_eq!(product, m);
            assert_eq!(least[m] as usize == m, is_prime(m) || m == 2);
        }
    }

    /// Kvadrat ume da izađe iz tipa pre nego što granica bude dostignuta.
    #[test]
    fn square_overflows_in_u32() {
        assert_eq!(65_537u32.checked_mul(65_537), None);
        assert_eq!(65_521u32.checked_mul(65_521), Some(4_293_001_441));
    }
}
