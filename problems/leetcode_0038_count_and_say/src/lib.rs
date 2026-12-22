//! LeetCode 38: Count and Say.
//! https://leetcode.com/problems/count-and-say/
//!
//! Prvi član je "1". Svaki sledeći nastaje kad se prethodni pročita naglas:
//! za svaku grupu istih cifara kaže se koliko ih je i koja je cifra.
//! Vrati n-ti član, za n od 1 do 30.

pub mod chain;
pub mod recursive;
pub mod two_buffers;

pub type Solver = fn(i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recursive", recursive::count_and_say),
    ("two_buffers", two_buffers::count_and_say),
    ("chain", chain::count_and_say),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(1, "1");
        check(4, "1211");
    }

    #[test]
    fn first_terms() {
        check(2, "11");
        check(3, "21");
        check(5, "111221");
        check(6, "312211");
        check(7, "13112221");
        check(8, "1113213211");
        check(9, "31131211131221");
        check(10, "13211311123113112211");
    }

    /// Provera u suprotnom smeru: kad se član razmota, dobija se prethodni.
    #[test]
    fn unrolling_gives_previous() {
        for (name, solve) in SOLUTIONS {
            for n in 2..=35 {
                let unrolled: String = solve(n)
                    .as_bytes()
                    .chunks(2)
                    .map(|pair| {
                        let times = usize::from(pair[0] - b'0');
                        char::from(pair[1]).to_string().repeat(times)
                    })
                    .collect();
                assert_eq!(unrolled, solve(n - 1), "{name}: {n}");
            }
        }
    }

    /// Dužina najvećeg dozvoljenog člana, i cifre koje se pojavljuju.
    #[test]
    fn largest_term() {
        for (name, solve) in SOLUTIONS {
            let term = solve(30);
            assert_eq!(term.len(), 4462, "{name}");
            assert!(term.bytes().all(|c| (b'1'..=b'3').contains(&c)), "{name}");
            assert!(!term.contains("1111"), "{name}");
        }
    }
}
