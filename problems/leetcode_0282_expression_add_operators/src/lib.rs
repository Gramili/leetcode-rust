//! LeetCode 282: Expression Add Operators.
//! https://leetcode.com/problems/expression-add-operators/
//!
//! Između cifara stavi +, − ili *, ili ništa, tako da izraz ima zadatu
//! vrednost. Vrati sve takve izraze. Cifara je od 1 do 10, a cilj staje u
//! 32 bita. Broj ne sme da počne suvišnom nulom.

pub mod backtracking;
pub mod brute_force;
pub mod meet_in_middle;

pub type Solution = fn(String, i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::add_operators),
    ("backtracking", backtracking::add_operators),
    ("meet_in_middle", meet_in_middle::add_operators),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled izraza nije zadat, pa se porede uređeni spiskovi.
    fn sorted(solve: Solution, num: &str, target: i32) -> Vec<String> {
        let mut all = solve(num.to_string(), target);
        all.sort();
        all
    }

    fn check(num: &str, target: i32, expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort();
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                sorted(solve, num, target),
                expected,
                "{name}: {num} {target}"
            );
        }
    }

    /// Uzor koji ne vodi zbir i sabirak: izraz se seče na + i −, a svaki
    /// deo na *.
    fn expected(num: &str, target: i32) -> Vec<String> {
        let mut texts = vec![num[..1].to_string()];
        for digit in num[1..].chars() {
            texts = (texts.iter())
                .flat_map(|t| ["", "+", "-", "*"].map(|sign| format!("{t}{sign}{digit}")))
                .collect();
        }
        texts.retain(|text| {
            let mut numbers = text.split(['+', '-', '*']);
            if numbers.any(|x| x.len() > 1 && x.starts_with('0')) {
                return false;
            }
            let signed = text.replace('-', "+-");
            let total: i128 = (signed.split('+'))
                .map(|term| {
                    let (sign, term) = match term.strip_prefix('-') {
                        Some(rest) => (-1, rest),
                        None => (1, term),
                    };
                    let factors = term.split('*').map(|x| x.parse::<i128>().unwrap());
                    sign * factors.product::<i128>()
                })
                .sum();
            total == i128::from(target)
        });
        texts.sort();
        texts
    }

    #[test]
    fn leetcode_examples() {
        check("123", 6, &["1*2*3", "1+2+3"]);
        check("232", 8, &["2*3+2", "2+3*2"]);
        check("3456237490", 9191, &[]);
        check("105", 5, &["1*0+5", "10-5"]);
        check("00", 0, &["0*0", "0+0", "0-0"]);
    }

    #[test]
    fn traps() {
        check("7", 7, &["7"]);
        check("7", -7, &[]); // ispred prvog broja nema znaka
        check("0", 0, &["0"]);
        check("05", 5, &["0+5"]);
        check("10", 10, &["10"]);
        check("100", 100, &["100"]);
        check("1000", 1000, &["1000"]);
        // množenje posle oduzimanja: 1 - 2*3*4
        check("1234", -23, &["1-2*3*4"]);
    }

    /// Brojevi i međurezultati koji ne staju u 32 bita.
    #[test]
    fn overflow() {
        check("2147483647", i32::MAX, &["2147483647"]);
        check("2147483648", i32::MIN, &[]);
        // 2147483648 u 32 bita postaje -2147483648
        check("9999999999", i32::MAX, &[]);
        for target in [0, 1_410_065_407] {
            let want = expected("9999999999", target);
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve, "9999999999", target), want, "{name}");
            }
        }
    }

    /// Svi tekstovi do tri cifre, sa nekoliko ciljeva.
    #[test]
    fn every_short_input() {
        for n in 1..=3_usize {
            for code in 0..10_u32.pow(n as u32) {
                let num = format!("{code:0n$}");
                for target in [-9, 0, 1, 5, 12] {
                    let want = expected(&num, target);
                    for (name, solve) in SOLUTIONS {
                        assert_eq!(sorted(solve, &num, target), want, "{name}: {num} {target}");
                    }
                }
            }
        }
    }

    /// Najveća dužina, i ulaz sa najviše odgovora.
    #[test]
    fn longest() {
        for (num, target) in [("0000000000", 0), ("1234567890", 45), ("1111111111", 3)] {
            let want = expected(num, target);
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve, num, target), want, "{name}: {num}");
            }
        }
        assert_eq!(expected("0000000000", 0).len(), 19_683);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..400 {
            let (n, kinds) = (1 + below(7), 2 + below(9));
            let num: String = (0..n)
                .map(|_| char::from(b'0' + below(kinds.min(10)) as u8))
                .collect();
            let target = below(200) as i32 - 100;
            let want = expected(&num, target);
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve, &num, target), want, "{name}: {num} {target}");
            }
        }
    }
}
