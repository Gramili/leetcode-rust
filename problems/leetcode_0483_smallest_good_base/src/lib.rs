//! LeetCode 483: Smallest Good Base.
//! https://leetcode.com/problems/smallest-good-base/
//!
//! Osnova k, bar 2, je dobra za n kad su sve cifre broja n u njoj jedinice.
//! Za n od 3 do 10^18, zadato kao tekst, vrati najmanju dobru osnovu, opet
//! kao tekst.

pub mod binary_search;
pub mod every_base;
pub mod root;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_base", every_base::smallest_good_base),
    ("binary_search", binary_search::smallest_good_base),
    ("root", root::smallest_good_base),
];

#[cfg(test)]
mod tests {
    use super::*;

    const LIMIT: u64 = 1_000_000_000_000_000_000;

    /// Prolazak kroz sve osnove je spor, pa se za velike odgovore preskače.
    fn check(n: u64, expected: u64) {
        for (name, solve) in SOLUTIONS {
            if name != "every_base" || expected <= 5_000 {
                assert_eq!(solve(n.to_string()), expected.to_string(), "{name}: {n}");
            }
        }
    }

    /// Zapis od `digits` jedinica u osnovi k; `None` kad pređe granicu.
    fn repunit(k: u64, digits: u32) -> Option<u64> {
        let mut sum = 0_u64;
        for _ in 0..digits {
            sum = sum.checked_mul(k)?.checked_add(1)?;
        }
        (sum <= LIMIT).then_some(sum)
    }

    #[test]
    fn leetcode_examples() {
        check(13, 3);
        check(4_681, 8);
        check(LIMIT, LIMIT - 1);
    }

    #[test]
    fn borders() {
        check(3, 2);
        check(4, 3);
        check(5, 4);
        check(6, 5);
        check(7, 2);
        // potpuni stepeni: jedan koren je ceo broj, i baš on nije osnova
        check(64, 63);
        check(125, 124);
        // a neki potpuni stepeni imaju dobru osnovu uz drugu dužinu
        check(121, 3);
        check(343, 18);
        check(400, 7);
        check(1 << 59, (1 << 59) - 1);
        check(LIMIT - 1, LIMIT - 2);
    }

    /// Dva broja koja imaju po dve dobre osnove i pored osnove n - 1.
    #[test]
    fn two_good_bases() {
        assert_eq!((repunit(2, 5), repunit(5, 3)), (Some(31), Some(31)));
        assert_eq!((repunit(2, 13), repunit(90, 3)), (Some(8_191), Some(8_191)));
        check(31, 2);
        check(8_191, 2);
    }

    /// Najduži i najširi zapisi koji staju u granicu.
    #[test]
    fn extremes() {
        check((1 << 59) - 1, 2);
        check(repunit(999_999_999, 3).unwrap(), 999_999_999);
        assert_eq!(repunit(1_000_000_000, 3), None);
        assert_eq!(repunit(2, 60), None);
    }

    #[test]
    fn every_small_n() {
        for n in 3..2_500 {
            let best = (2..n).find(|&k| (2..14).any(|d| repunit(k, d) == Some(n)));
            check(n, best.unwrap());
        }
    }

    /// Svi brojevi do granice koji imaju bar četiri jedinice, i oni sa tri
    /// za prvih i poslednjih sto hiljada osnova. Usput se proverava i da
    /// koren u f64, bez popravke, daje baš tu osnovu.
    #[test]
    fn every_long_repunit() {
        let mut count = 0;
        let mut one = |k: u64, digits: u32| {
            let Some(n) = repunit(k, digits) else {
                return false;
            };
            let power = digits - 1;
            let root = ((n as f64).ln() / f64::from(power)).exp();
            assert_eq!(root as u64, k, "{digits} jedinica");
            // koliko je koren daleko od celog broja
            assert!(
                root.fract() > 0.01 && root.fract() < 0.8,
                "{k}, {digits}: {root}"
            );
            let best = if n == 31 || n == 8_191 { 2 } else { k };
            if k.is_multiple_of(8) || k < 50 {
                assert_eq!(root::smallest_good_base(n.to_string()), best.to_string());
            }
            if k.is_multiple_of(50) || k < 50 {
                assert_eq!(
                    binary_search::smallest_good_base(n.to_string()),
                    best.to_string()
                );
            }
            count += 1;
            true
        };
        for digits in 4..=60 {
            for k in 2.. {
                if !one(k, digits) {
                    break;
                }
            }
        }
        for k in (2..100_000).chain(999_900_000..1_000_000_000) {
            one(k, 3);
        }
        assert!(count > 1_200_000, "{count}");
    }

    /// Slučajni veliki brojevi, i susedi brojeva sa dobrom osnovom.
    #[test]
    fn random_large() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 3) % limit
        };
        for i in 0..20_000 {
            let n = match i % 2 {
                0 => 3 + below(LIMIT - 2),
                _ => {
                    let digits = 3 + below(10) as u32;
                    let top = (LIMIT as f64).powf(1.0 / f64::from(digits - 1)) as u64;
                    let near = repunit(2 + below(top - 2), digits).unwrap();
                    (near + below(3) - 1).max(3)
                }
            };
            let answer = root::smallest_good_base(n.to_string());
            assert_eq!(binary_search::smallest_good_base(n.to_string()), answer);
            let k: u64 = answer.parse().unwrap();
            assert!((2..=60).any(|d| repunit(k, d) == Some(n)), "{n}: {k}");
        }
    }

    /// Zbir za kandidata iz korena je ispod 2n, pa ne prelazi u64.
    #[test]
    fn sum_fits() {
        for power in 2..=59 {
            let base = (LIMIT as f64).powf(1.0 / f64::from(power)) as u64;
            let sum = (0..power).fold(1_u64, |sum, _| sum * base + 1);
            assert!(sum < 2 * LIMIT);
        }
    }

    /// Gde f64 zaista pogreši: kad je pravi koren ceo broj. Za tu dužinu
    /// zapisa dobra osnova ne postoji, pa odgovor ostaje tačan.
    #[test]
    fn rounding_exists() {
        assert_eq!((64_f64.ln() / 2.0).exp() as u64, 7);
        assert_eq!(125_f64.powf(1.0 / 3.0) as u64, 4);
    }
}
