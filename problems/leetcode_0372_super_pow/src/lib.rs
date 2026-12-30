//! LeetCode 372: Super Pow.
//! https://leetcode.com/problems/super-pow/
//!
//! Ostatak pri deljenju sa 1337 za a na b, gde je b zadat kao niz cifara.

pub mod cycle;
pub mod decimal_power;
pub mod euler;
pub mod one_by_one;

pub type Solver = fn(i32, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("one_by_one", one_by_one::super_pow),
    ("decimal_power", decimal_power::super_pow),
    ("cycle", cycle::super_pow),
    ("euler", euler::super_pow),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: i32, b: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a, b.to_vec()), expected, "{name}: {a} na {b:?}");
        }
    }

    fn digits(number: u64) -> Vec<i32> {
        number
            .to_string()
            .bytes()
            .map(|c| i32::from(c - b'0'))
            .collect()
    }

    /// Po definiciji: množi e puta. Ne koristi ništa iz rešenja.
    fn slow(a: i32, e: u64) -> i32 {
        (0..e).fold(1, |r, _| r * i64::from(a) % 1337) as i32
    }

    #[test]
    fn leetcode_examples() {
        check(2, &[3], 8);
        check(2, &[1, 0], 1024);
        check(1, &[4, 3, 3, 8, 5, 2], 1);
    }

    /// Osnova deljiva sa 7 ili 191 i izložilac deljiv sa 1140: ovde bi
    /// stepen nula dao pogrešnu jedinicu.
    #[test]
    fn base_shares_a_factor() {
        for e in [1140, 2280, 570, 11_400, 1_140_000] {
            check(7, &digits(e), 574);
            check(191, &digits(e), 764);
            check(1337, &digits(e), 0);
            check(2674, &digits(e), 0);
            check(2, &digits(e), 1);
        }
        check(i32::MAX, &digits(1140), 1);
    }

    /// Svaka osnova po modulu 1337 i svaki izložilac kroz dva puna kruga.
    #[test]
    fn every_base_against_definition() {
        for a in 1..=1337 {
            let mut expected = 1;
            for e in 1..=2300_u64 {
                expected = expected * a % 1337;
                // tri brza rešenja za sve, a sva četiri za deo
                if e <= 12 || e % 97 == 0 || e % 570 <= 1 {
                    check(a, &digits(e), expected);
                } else {
                    assert_eq!(euler::super_pow(a, digits(e)), expected);
                }
            }
        }
    }

    /// Tvrdnja na kojoj počiva svođenje: od prvog stepena nadalje se niz
    /// ostataka ponavlja na svakih 1140, a i na svakih 570.
    #[test]
    fn powers_repeat() {
        for a in 0..1337 {
            assert_eq!(slow(a, 1), slow(a, 1141));
            assert_eq!(slow(a, 1), slow(a, 571));
        }
        // nulti stepen se ponavlja samo za osnove uzajamno proste sa 1337
        let same = (0..1337).filter(|&a| slow(a, 1140) == 1).count();
        assert_eq!(same, 1140);
        // dužine krugova koje piše stranica
        let len = |a| (1..).find(|&e| slow(a, e + 1) == slow(a, 1)).unwrap();
        assert_eq!((len(2), len(3), len(7)), (285, 570, 10));
        assert_eq!((1..1337).map(len).max(), Some(570));
    }

    #[test]
    fn largest_input() {
        for a in [i32::MAX, 2, 7, 191, 1336, 1338] {
            for digit in [1, 9] {
                let b = vec![digit; 2000];
                check(a, &b, one_by_one::super_pow(a, b.clone()));
            }
        }
        let mut b = vec![0; 2000];
        b[0] = 1;
        check(3, &b, one_by_one::super_pow(3, b.clone()));
    }

    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let a = match next(4) {
                0 => 7 * (1 + next(300_000_000)) as i32,
                1 => 191 * (1 + next(11_000_000)) as i32,
                _ => 1 + next(i32::MAX as u64) as i32,
            };
            let e = 1 + next(50_000);
            check(a, &digits(e), slow(a, e));
        }
    }
}
