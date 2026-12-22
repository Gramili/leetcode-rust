//! LeetCode 233: Number of Digit One.
//! https://leetcode.com/problems/number-of-digit-one/
//!
//! Koliko se puta cifra 1 pojavljuje u zapisu svih celih brojeva od 0 do n.
//! Zadatak daje n od 0 do 10^9.

pub mod brute_force;
pub mod by_lead;
pub mod by_place;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::count_digit_one),
    ("by_lead", by_lead::count_digit_one),
    ("by_place", by_place::count_digit_one),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Najveće dozvoljeno n.
    const LIMIT: i32 = 1_000_000_000;

    /// Brza rešenja, bez grube sile.
    fn fast() -> impl Iterator<Item = (&'static str, Solver)> {
        SOLUTIONS
            .into_iter()
            .filter(|(name, _)| *name != "brute_force")
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(13), 6, "{name}");
            assert_eq!(solve(0), 0, "{name}");
        }
    }

    /// Uzor je brojanje znakova u tekstu, za svaki n redom.
    #[test]
    fn every_small() {
        let mut expected = 0;
        for n in 0..=30_000 {
            expected += n.to_string().matches('1').count() as i32;
            for (name, solve) in fast() {
                assert_eq!(solve(n), expected, "{name}: {n}");
            }
            if n % 1_000 < 3 {
                assert_eq!(brute_force::count_digit_one(n), expected, "{n}");
            }
        }
    }

    /// Poznate vrednosti na ivicama zadatka.
    #[test]
    fn limits() {
        for (name, solve) in fast() {
            // u 10^k brojeva svako od k mesta ima jedinicu u desetini njih
            for k in 1..=9 {
                let all = 10_i32.pow(k);
                assert_eq!(solve(all - 1), all / 10 * k as i32, "{name}: {k}");
                assert_eq!(solve(all), all / 10 * k as i32 + 1, "{name}: {k}");
            }
            assert_eq!(solve(LIMIT), 900_000_001, "{name}");
        }
    }

    /// Susedni odgovori se razlikuju za broj jedinica u novom broju.
    #[test]
    fn steps_at_random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + ((state >> 16) % LIMIT as u64) as i32;
            let ones = n.to_string().matches('1').count() as i32;
            for (name, solve) in fast() {
                assert_eq!(solve(n) - solve(n - 1), ones, "{name}: {n}");
            }
            assert_eq!(by_lead::count_digit_one(n), by_place::count_digit_one(n));
        }
    }

    /// Za n preko granice ni odgovor više ne staje u i32 (2.971.027.783).
    #[test]
    fn answer_would_not_fit() {
        let (mut high, mut low, mut place, mut total) = (i64::from(i32::MAX), 0, 1, 0_i64);
        while high > 0 {
            let digit = high % 10;
            high /= 10;
            total += high * place + [0, low + 1, place][digit.min(2) as usize];
            low += digit * place;
            place *= 10;
        }
        assert_eq!(total, 2_971_027_783);
        assert!(total > i64::from(i32::MAX));
    }
}
