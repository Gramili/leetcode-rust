//! LeetCode 93: Restore IP Addresses.
//! https://leetcode.com/problems/restore-ip-addresses/
//!
//! Iz niza cifara napravi sve ispravne IP adrese umetanjem tri tačke.
//! Tekst ima od 1 do 20 znakova i sadrži samo cifre.

pub mod backtracking;
pub mod brute_force;
pub mod part_by_part;
pub mod three_lengths;

pub type Solver = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::restore_ip_addresses),
    ("part_by_part", part_by_part::restore_ip_addresses),
    ("backtracking", backtracking::restore_ip_addresses),
    ("three_lengths", three_lengths::restore_ip_addresses),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(digits: &str, expected: &[&str]) {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(digits.to_string());
            got.sort();
            let mut want = expected.to_vec();
            want.sort();
            assert_eq!(got, want, "{name}: {digits:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("25525511135", &["255.255.11.135", "255.255.111.35"]);
        check("0000", &["0.0.0.0"]);
        check(
            "101023",
            &[
                "1.0.10.23",
                "1.0.102.3",
                "10.1.0.23",
                "10.10.2.3",
                "101.0.2.3",
            ],
        );
    }

    #[test]
    fn too_short_or_too_long() {
        for digits in ["1", "12", "123", "1111111111111", "11111111111111111111"] {
            check(digits, &[]);
        }
        check("1234", &["1.2.3.4"]);
        check("255255255255", &["255.255.255.255"]);
        check("256255255255", &[]);
    }

    /// Nula sme da stoji samo sama.
    #[test]
    fn leading_zeros() {
        check("00000", &[]);
        check("010010", &["0.10.0.10", "0.100.1.0"]);
        check("10001", &["10.0.0.1"]);
    }

    /// Najviše podela ima osam cifara, i nijedna kraća dužina ih nema više.
    #[test]
    fn most_answers() {
        for (n, count) in [(4, 1), (6, 10), (7, 16), (8, 19), (9, 16), (12, 1)] {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve("1".repeat(n)).len(), count, "{name}: {n}");
            }
        }
    }

    /// Obrnuta provera: od svih adresa sa malim izborom delova se sklope
    /// cifre, pa rešenje mora da vrati baš tu adresu.
    #[test]
    fn finds_every_address() {
        let pieces = ["0", "1", "10", "25", "99", "100", "249", "255"];
        for a in pieces {
            for b in pieces {
                for c in pieces {
                    for d in pieces {
                        let (digits, address) = ([a, b, c, d].concat(), [a, b, c, d].join("."));
                        for (name, solve) in SOLUTIONS {
                            let found = solve(digits.clone());
                            assert!(found.contains(&address), "{name}: {address}");
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn solutions_agree_on_random_digits() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (length, digits) = (1 + next(14), 1 + next(10));
            let text: String = (0..length)
                .map(|_| char::from(b'0' + next(digits) as u8))
                .collect();
            let want = brute_force::restore_ip_addresses(text.clone());
            for (name, solve) in SOLUTIONS {
                // Svi idu od kraćih ka dužim delovima, pa je i redosled isti.
                assert_eq!(solve(text.clone()), want, "{name}: {text:?}");
            }
        }
    }
}
