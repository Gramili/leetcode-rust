//! LeetCode 66: Plus One.
//! https://leetcode.com/problems/plus-one/
//!
//! Broj je zapisan kao niz cifara, od najviše ka najnižoj. Dodaj mu jedan
//! i vrati cifre zbira. Cifara ima od 1 do 100, bez vodećih nula.

pub mod carry_through;
pub mod early_stop;
pub mod last_not_nine;

pub type Solver = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("carry_through", carry_through::plus_one),
    ("last_not_nine", last_not_nine::plus_one),
    ("early_stop", early_stop::plus_one),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(digits: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(digits.to_vec()), expected, "{name}: {digits:?}");
        }
    }

    fn digits(number: u128) -> Vec<i32> {
        let text = number.to_string();
        text.bytes().map(|c| i32::from(c - b'0')).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[1, 2, 4]);
        check(&[4, 3, 2, 1], &[4, 3, 2, 2]);
        check(&[9], &[1, 0]);
    }

    #[test]
    fn zero() {
        check(&[0], &[1]);
    }

    /// Prenos staje na devetki koja nije na kraju samo ako je iza nje nešto
    /// manje od devet.
    #[test]
    fn nines_in_the_middle() {
        check(&[1, 9, 9, 8, 9], &[1, 9, 9, 9, 0]);
        check(&[1, 9, 9, 9, 9], &[2, 0, 0, 0, 0]);
    }

    #[test]
    fn every_small_number() {
        for number in 0..20_000 {
            check(&digits(number), &digits(number + 1));
        }
    }

    /// Brojevi koji ne staju u u64, oko svakog stepena desetice.
    #[test]
    fn around_powers_of_ten() {
        for exponent in 1..38 {
            let power = 10_u128.pow(exponent);
            for number in [power - 2, power - 1, power, power * 2 - 1] {
                check(&digits(number), &digits(number + 1));
            }
        }
    }

    /// Najduži ulaz: sto devetki daje jedinicu i sto nula.
    #[test]
    fn hundred_nines() {
        let mut expected = vec![0; 101];
        expected[0] = 1;
        check(&[9; 100], &expected);
    }

    /// Nasumični brojevi od 100 cifara sa nasumičnim brojem devetki na kraju.
    #[test]
    fn random_long_numbers() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..1_000 {
            let nines = next(100) as usize;
            let mut number: Vec<i32> = (0..100).map(|_| next(9) as i32).collect();
            number[0] += 1;
            number[100 - nines..].fill(9);
            // Cifra ispred devetki je najviše 8 ili je prva, uvećana.
            let stop = 99 - nines;
            if number[stop] == 9 {
                number[stop] = 5;
            }
            let mut expected = number.clone();
            expected[stop] += 1;
            expected[stop + 1..].fill(0);
            check(&number, &expected);
        }
    }
}
