//! LeetCode 326: Power of Three.
//! https://leetcode.com/problems/power-of-three/
//!
//! Da li je ceo broj n stepen trojke, to jest da li postoji ceo broj x za
//! koji je n = 3^x. Dozvoljen je svaki i32, i nula i negativni.

pub mod by_length;
pub mod divides;
pub mod dividing;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("dividing", dividing::is_power_of_three),
    ("divides", divides::is_power_of_three),
    ("by_length", by_length::is_power_of_three),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Svih 20 stepena koji staju u i32, izračunato u širem tipu.
    fn powers() -> Vec<i32> {
        let all = std::iter::successors(Some(1_i64), |p| Some(p * 3));
        all.map_while(|p| i32::try_from(p).ok()).collect()
    }

    fn check(n: i32) {
        let expected = powers().contains(&n);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(27), "{name}");
            assert!(!solve(0), "{name}");
            assert!(!solve(-1), "{name}");
            assert!(solve(9), "{name}");
            assert!(!solve(45), "{name}");
        }
    }

    #[test]
    fn borders() {
        assert_eq!(powers().len(), 20);
        assert_eq!(powers().last(), Some(&1_162_261_467));
        for n in [0, 1, -1, -3, 2, 3, i32::MIN, i32::MIN + 1, i32::MAX] {
            check(n);
        }
    }

    /// Svaki stepen, njegovi susedi, umnošci, i sve to sa minusom.
    #[test]
    fn every_power_and_neighbours() {
        for p in powers() {
            for near in -3..=3 {
                check(p + near);
                check(-p + near);
            }
            for times in [2, 5, 7] {
                check(p.wrapping_mul(times));
            }
        }
    }

    #[test]
    fn small_and_random() {
        (-10_000..100_000).for_each(check);
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            check((state >> 16) as i32);
        }
    }

    /// Nijedna dužina binarnog zapisa nema dva stepena trojke, a 11 od 31
    /// nema nijedan.
    #[test]
    fn at_most_one_power_per_length() {
        let mut lengths: Vec<u32> = powers().iter().map(|p| p.ilog2()).collect();
        assert_eq!(lengths[..6], [0, 1, 3, 4, 6, 7]);
        lengths.dedup();
        assert_eq!(lengths.len(), 20);
    }

    /// Brojke iz teksta na stranici: šta bi svaka provera rekla bez n > 0.
    #[test]
    fn why_the_sign_check_is_needed() {
        const LARGEST: i32 = 1_162_261_467;
        assert_eq!(LARGEST.checked_rem(0), None);
        let wrong = powers().into_iter().filter(|p| LARGEST % -p == 0);
        assert_eq!(wrong.count(), 20);
        assert_eq!(0_i32.checked_ilog2(), None);
        assert_eq!((-9_i32).checked_ilog2(), None);
    }

    /// Zašto logaritam nije rešenje: količnik prirodnih logaritama nije
    /// uvek ceo ni kad bi morao. Sa log10 ispadne tačan, ali slučajno.
    #[test]
    fn logarithm_depends_on_rounding() {
        let whole = |x: f64| x.fract() == 0.0;
        let ln = |n: &i32| whole(f64::from(*n).ln() / 3_f64.ln());
        let log10 = |n: &i32| whole(f64::from(*n).log10() / 3_f64.log10());
        assert!(ln(&27) && !ln(&243));
        assert_eq!(powers().iter().filter(|p| !ln(p)).count(), 5);
        assert!(powers().iter().all(log10));
    }
}
