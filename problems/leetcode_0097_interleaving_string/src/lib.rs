//! LeetCode 97: Interleaving String.
//! https://leetcode.com/problems/interleaving-string/
//!
//! Može li treća reč da nastane preplitanjem prve dve, tako da slova svake
//! zadrže svoj redosled?

pub mod bit_diagonals;
pub mod brute_force;
pub mod memo;
pub mod one_row;

pub type Solver = fn(String, String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::is_interleave),
    ("memo", memo::is_interleave),
    ("one_row", one_row::is_interleave),
    ("bit_diagonals", bit_diagonals::is_interleave),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solver)], a: &str, b: &str, c: &str, expected: bool) {
        for (name, solve) in solutions {
            // Prve dve reči smeju da zamene mesta.
            let there = solve(a.to_string(), b.to_string(), c.to_string());
            let back = solve(b.to_string(), a.to_string(), c.to_string());
            assert_eq!((there, back), (expected, expected), "{name}: {a} {b} {c}");
        }
    }

    fn check(a: &str, b: &str, c: &str, expected: bool) {
        check_with(&SOLUTIONS, a, b, c, expected);
    }

    #[test]
    fn leetcode_examples() {
        check("aabcc", "dbbca", "aadbbcbcac", true);
        check("aabcc", "dbbca", "aadbbbaccc", false);
        check("", "", "", true);
    }

    #[test]
    fn empty_and_lengths() {
        check("", "abc", "abc", true);
        check("", "abc", "acb", false);
        check("a", "", "", false);
        check("a", "b", "a", false);
        check("a", "b", "abb", false);
    }

    /// Ista slova nisu dovoljna, a pohlepan izbor promaši.
    #[test]
    fn traps() {
        check("ab", "cd", "acdb", true);
        check("ab", "cd", "bacd", false);
        check("aab", "aac", "aaacab", true);
        check("aa", "ab", "aaba", true);
    }

    #[test]
    fn longest() {
        let a = "a".repeat(100);
        let fast = &SOLUTIONS[1..];
        check_with(fast, &a, &a, &"a".repeat(200), true);
        check_with(fast, &a, &a, &format!("{}b", "a".repeat(199)), false);
        check_with(fast, &a, &"b".repeat(100), &"ab".repeat(100), true);
        check_with(fast, &a, "", &a, true);
        check_with(fast, &a, "b", &format!("{}ba", "a".repeat(99)), true);
    }

    /// Nezavisna provera: svaki izbor mesta za slova prve reči.
    #[test]
    fn random_against_all_choices() {
        let mut seed = 5_u64;
        let mut random = |limit: usize| {
            seed = seed * 48_271 % 2_147_483_647;
            seed as usize % limit
        };
        for _ in 0..4_000 {
            let letters = 1 + random(4);
            let mut word = || -> Vec<u8> {
                (0..random(6))
                    .map(|_| b'a' + random(letters) as u8)
                    .collect()
            };
            let (a, b) = (word(), word());
            // Pravo preplitanje, pa u pola slučajeva dva slova zamenjena.
            let (mut x, mut y, mut c) = (a.iter(), b.iter(), Vec::new());
            while c.len() < a.len() + b.len() {
                c.extend(if random(2) == 0 { x.next() } else { y.next() });
            }
            if c.len() > 1 && random(2) == 0 {
                let (i, j) = (random(c.len()), random(c.len()));
                c.swap(i, j);
            }
            let expected = (0..1_u32 << c.len())
                .filter(|mask| mask.count_ones() as usize == a.len())
                .any(|mask| {
                    let (mut x, mut y) = (a.iter(), b.iter());
                    c.iter().enumerate().all(|(k, letter)| {
                        let from = if mask >> k & 1 == 1 { &mut x } else { &mut y };
                        from.next() == Some(letter)
                    })
                });
            let text = |w: &[u8]| String::from_utf8(w.to_vec()).unwrap();
            check(&text(&a), &text(&b), &text(&c), expected);
        }
    }

    /// Duže reči: brza rešenja se slažu međusobno.
    #[test]
    fn random_long() {
        let mut seed = 23_u64;
        let mut random = |limit: usize| {
            seed = seed * 48_271 % 2_147_483_647;
            seed as usize % limit
        };
        for _ in 0..400 {
            let letters = 1 + random(3);
            let mut word = || -> String {
                (0..random(101))
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let (a, b) = (word(), word());
            let (mut x, mut y, mut c) = (a.chars(), b.chars(), String::new());
            while c.len() < a.len() + b.len() {
                c.extend(if random(2) == 0 { x.next() } else { y.next() });
            }
            if random(2) == 0 {
                c = c.chars().rev().collect();
            }
            let expected = one_row::is_interleave(a.clone(), b.clone(), c.clone());
            check_with(&SOLUTIONS[1..], &a, &b, &c, expected);
        }
    }
}
