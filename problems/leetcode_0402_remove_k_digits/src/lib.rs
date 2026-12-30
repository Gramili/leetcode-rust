//! LeetCode 402: Remove K Digits.
//! https://leetcode.com/problems/remove-k-digits/
//!
//! Iz broja zapisanog kao tekst obriši tačno k cifara tako da preostali
//! broj bude najmanji mogući. Odgovor je bez vodećih nula, a prazan je "0".
//! Važi 1 <= k <= num.length <= 10^5; num nema vodećih nula, osim same "0".

pub mod one_by_one;
pub mod smallest_in_window;
pub mod stack;

pub type Solution = fn(String, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("one_by_one", one_by_one::remove_kdigits),
    ("smallest_in_window", smallest_in_window::remove_kdigits),
    ("stack", stack::remove_kdigits),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: &str, k: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num.to_string(), k), expected, "{name}: {num}, {k}");
        }
    }

    /// Uzor koji ne deli ništa sa rešenjima: svaki izbor mesta koja ostaju,
    /// a poređenje je po vrednosti broja.
    fn expected(num: &str, k: i32) -> String {
        let digits = num.as_bytes();
        let keep = digits.len() as u32 - k as u32;
        (0_u32..1 << digits.len())
            .filter(|mask| mask.count_ones() == keep)
            .map(|mask| {
                (0..digits.len())
                    .filter(|i| mask >> i & 1 == 1)
                    .fold(0_u64, |value, i| value * 10 + u64::from(digits[i] - b'0'))
            })
            .min()
            .unwrap()
            .to_string()
    }

    fn random_source(mut state: u64) -> impl FnMut(u64) -> u64 {
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check("1432219", 3, "1219");
        check("10200", 1, "200");
        check("10", 2, "0");
    }

    #[test]
    fn borders() {
        check("0", 1, "0");
        check("9", 1, "0");
        check("10", 1, "0");
        check("12345", 5, "0");
        // cifre rastu: nijedna ne odlazi zbog manje, pa se briše sa kraja
        check("12345", 2, "123");
        check("1111", 3, "1");
        // cifre opadaju: odlazi sve sa početka
        check("54321", 2, "321");
        // vodeće nule nastaju tek brisanjem
        check("100200", 1, "200");
        check("100200", 2, "0");
        check("10001", 1, "1");
        check("10001", 4, "0");
        // brisanja preostane i posle vodećih nula
        check("1002", 2, "0");
        check("100234", 3, "2");
        check("112", 1, "11");
        check("5337", 2, "33");
    }

    #[test]
    fn random() {
        let mut below = random_source(0x9E37_79B9_7F4A_7C15);
        for _ in 0..6_000 {
            let (n, top) = (1 + below(11), 1 + below(9));
            // prva cifra nije nula, kao što zadatak garantuje
            let mut num = (1 + below(top)).to_string();
            for _ in 1..n {
                num.push(char::from(b'0' + below(top + 1) as u8));
            }
            let k = 1 + below(n) as i32;
            check(&num, k, &expected(&num, k));
        }
    }

    /// Duži brojevi, gde uzor više ne stiže: tri rešenja među sobom.
    #[test]
    fn random_long() {
        let mut below = random_source(0x2545_F491_4F6C_DD1D);
        for _ in 0..3_000 {
            let (n, top) = (1 + below(300), 1 + below(9));
            let mut num = (1 + below(top)).to_string();
            for _ in 1..n {
                num.push(char::from(b'0' + below(top + 1) as u8));
            }
            let k = 1 + below(n) as i32;
            check(&num, k, &stack::remove_kdigits(num.clone(), k));
        }
    }

    /// Najduži ulazi. Spora dva se puštaju samo gde rade malo koraka.
    #[test]
    fn longest() {
        let n = 100_000;
        let solve = stack::remove_kdigits;
        assert_eq!(solve("7".repeat(n), n as i32), "0");
        assert_eq!(solve("7".repeat(n), n as i32 - 1), "7");
        let rising: String = ('1'..='9').flat_map(|d| [d; 11_111]).collect();
        assert_eq!(solve(rising.clone(), 88_888), "1".repeat(11_111));
        let falling: String = rising.chars().rev().collect();
        assert_eq!(solve(falling, 88_888), "1".repeat(11_111));
        let zeros = format!("1{}", "0".repeat(n - 1));
        check(&zeros, 1, "0");
        let random: String = {
            let mut below = random_source(0x1234_5678_9ABC_DEF1);
            (0..n).map(|_| char::from(b'1' + below(9) as u8)).collect()
        };
        check(&random, 20, &solve(random.clone(), 20));
        assert_eq!(solve(random, n as i32), "0");
    }
}
