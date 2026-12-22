//! LeetCode 248: Strobogrammatic Number III.
//! https://leetcode.com/problems/strobogrammatic-number-iii/
//!
//! Koliko brojeva od `low` do `high`, uključujući i njih, izgleda isto i
//! kad se list okrene naopačke. Granice su tekst od 1 do 15 cifara, bez
//! vodećih nula, i `low <= high`.

pub mod brute_force;
pub mod digit_dp;
pub mod generate;

pub type Solution = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::strobogrammatic_in_range),
    ("generate", generate::strobogrammatic_in_range),
    ("digit_dp", digit_dp::strobogrammatic_in_range),
];

#[cfg(test)]
mod tests {
    use super::*;

    const LIMIT: u64 = 999_999_999_999_999;

    fn check(low: u64, high: u64, expected: i32) {
        for (name, solve) in SOLUTIONS {
            if name == "brute_force" && high - low > 100_000 {
                continue;
            }
            let answer = solve(low.to_string(), high.to_string());
            assert_eq!(answer, expected, "{name}: {low}..={high}");
        }
    }

    /// Svi strobogramatični do granice zadatka, uređeni: krajevi se dodaju
    /// na kraće, a brojevi sa nulom na početku se na kraju izbace.
    fn every() -> Vec<u64> {
        let mut by_len = vec![
            vec![String::new()],
            vec!["0".into(), "1".into(), "8".into()],
        ];
        for len in 2..=15 {
            let longer = by_len[len - 2]
                .iter()
                .flat_map(|w| ["0_0", "1_1", "6_9", "8_8", "9_6"].map(|p| p.replace('_', w)))
                .collect();
            by_len.push(longer);
        }
        let mut all: Vec<u64> = by_len[1..]
            .iter()
            .flatten()
            .filter(|w| w.len() == 1 || !w.starts_with('0'))
            .map(|w| w.parse().unwrap())
            .collect();
        all.sort_unstable();
        all
    }

    /// Uzor: broj članova uređenog spiska između granica.
    fn expected(all: &[u64], low: u64, high: u64) -> i32 {
        (all.partition_point(|x| *x <= high) - all.partition_point(|x| *x < low)) as i32
    }

    #[test]
    fn leetcode_examples() {
        check(50, 100, 3);
        check(0, 0, 1);
    }

    #[test]
    fn borders() {
        // obe granice se računaju
        check(69, 69, 1);
        check(69, 96, 3);
        check(70, 95, 1);
        check(9, 10, 0);
        check(0, 9, 3);
        // tekst „9“ je veći od teksta „11“, a broj nije
        check(8, 11, 2);
        // prva polovina je ista, a presuđuje druga: 6969 i 1001
        check(6_900, 6_968, 0);
        check(6_900, 6_969, 1);
        check(1_000, 1_001, 1);
        // sa šesticom u sredini ne postoji nijedan
        check(161, 180, 0);
        check(161, 181, 1);
    }

    #[test]
    fn whole_range() {
        let all = every();
        assert_eq!(all.len(), 312_499);
        check(0, LIMIT, 312_499);
        check(LIMIT, LIMIT, 0);
        // najveći broj sa 15 cifara
        check(
            986_666_689_999_986,
            LIMIT,
            expected(&all, 986_666_689_999_986, LIMIT),
        );
    }

    /// Svaki par granica do 1.200, i svaka gornja granica do 120.000.
    #[test]
    fn every_small() {
        let all = every();
        for low in 0..=1_200 {
            for high in (low..=1_200).step_by(7) {
                check(low, high, expected(&all, low, high));
            }
        }
        for high in 0..=120_000_u64 {
            let answer = digit_dp::strobogrammatic_in_range("0".into(), high.to_string());
            assert_eq!(answer, expected(&all, 0, high), "{high}");
        }
    }

    /// Slučajne granice svih dužina. Pola ih je baš na nekom od brojeva iz
    /// spiska ili odmah pored, jer se tu greši.
    #[test]
    fn random() {
        let all = every();
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 11) % limit
        };
        for round in 0..100_000 {
            let mut bound = || {
                if below(2) == 0 {
                    let near = all[below(all.len() as u64) as usize];
                    (near + below(3)).saturating_sub(1)
                } else {
                    let len = 1 + below(15) as u32;
                    below(10_u64.pow(len))
                }
            };
            let (a, b) = (bound(), bound());
            let (low, high) = (a.min(b), a.max(b));
            let answer = expected(&all, low, high);
            let got = digit_dp::strobogrammatic_in_range(low.to_string(), high.to_string());
            assert_eq!(got, answer, "{low}..={high}");
            // nabrajanje je sporo, pa samo ponekad
            if round % 500 == 0 {
                check(low, high, answer);
            }
        }
    }
}
