//! LeetCode 466: Count The Repetitions.
//! https://leetcode.com/problems/count-the-repetitions/
//!
//! Dugačak tekst je reč `s1` napisana `n1` puta zaredom, a traženi tekst je
//! `s2` napisan `n2` puta. Vrati najveće m za koje se traženi tekst, napisan
//! m puta zaredom, dobija brisanjem slova iz dugačkog. Reči imaju od 1 do 100
//! malih engleskih slova, a `n1` i `n2` su od 1 do 10^6.

pub mod copy_cycle;
pub mod doubling;
pub mod letter_by_letter;
pub mod next_letter;

pub type Solution = fn(String, i32, String, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("letter_by_letter", letter_by_letter::get_max_repetitions),
    ("copy_cycle", copy_cycle::get_max_repetitions),
    ("doubling", doubling::get_max_repetitions),
    ("next_letter", next_letter::get_max_repetitions),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s1: &str, n1: i32, s2: &str, n2: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s1.into(), n1, s2.into(), n2);
            assert_eq!(got, expected, "{name}: {s1} x {n1}, {s2} x {n2}");
        }
    }

    /// Nezavisan uzor: oba teksta se stvarno napišu, pa se za m = 1, 2, ...
    /// pita da li je traženi tekst podniz dugačkog.
    fn by_definition(s1: &str, n1: i32, s2: &str, n2: i32) -> i32 {
        let long = s1.repeat(n1 as usize);
        let wanted = s2.repeat(n2 as usize);
        let fits = |m: &i32| {
            let mut rest = long.chars();
            wanted
                .repeat(*m as usize)
                .chars()
                .all(|x| rest.any(|y| x == y))
        };
        (1..).take_while(fits).last().unwrap_or(0)
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    fn word(below: &mut impl FnMut(usize) -> usize, longest: usize, letters: usize) -> String {
        let n = 1 + below(longest);
        (0..n)
            .map(|_| char::from(b'a' + below(letters) as u8))
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("acb", 4, "ab", 2, 2);
        check("acb", 1, "acb", 1, 1);
    }

    #[test]
    fn borders() {
        check("a", 1, "a", 1, 1);
        check("a", 1, "a", 2, 0);
        check("a", 1, "b", 1, 0);
        check("a", 5, "aa", 1, 2); // s2 duže od s1
        check("a", 5, "aa", 3, 0);
        check("abc", 1_000_000, "abd", 1, 0); // d nema u s1
        check("abc", 1_000_000, "d", 1, 0);
        check("ba", 3, "ab", 1, 2); // reč ide preko granice dve kopije
        check("cba", 6, "abc", 1, 2); // svako slovo iz druge kopije
        check("aaa", 2, "aa", 1, 3);
        check("aab", 9, "ab", 4, 2); // deljenje sa n2 ostavlja ostatak
        check("abc", 2, "abc", 3, 0); // n1 < n2
        check("abab", 2, "ab", 3, 1); // n1 < n2, a ipak staje
    }

    #[test]
    fn largest_inputs() {
        const M: i32 = 1_000_000;
        let (a99, a100) = ("a".repeat(99), "a".repeat(100));
        // 100 različitih mesta pre ponavljanja, pa 99
        assert_eq!(by_definition(&a99, 7, &a100, 1), 6);
        for (name, solve) in SOLUTIONS.into_iter().filter(|s| s.0 != "letter_by_letter") {
            assert_eq!(
                solve(a99.clone(), M, a100.clone(), 1),
                990_000,
                "{name}: 99 i 100"
            );
            assert_eq!(
                solve(a100.clone(), M, a99.clone(), 1),
                1_010_101,
                "{name}: 100 i 99"
            );
            assert_eq!(
                solve(a100.clone(), M, "a".into(), 1),
                100 * M,
                "{name}: najveći odgovor"
            );
            assert_eq!(solve(a100.clone(), M, a100.clone(), M), 1, "{name}: jedan");
            assert_eq!(solve(a99.clone(), M, a100.clone(), M), 0, "{name}: nijedan");
        }
    }

    /// Najduži put do kruga koji sme da se desi: 50 kopija, pa krug od 50.
    #[test]
    fn long_way_to_the_cycle() {
        let s2 = "a".repeat(99) + "b";
        for n1 in [1, 49, 50, 51, 99, 100, 101, 150, 151, 5_000, 12_345] {
            // prva "b" se uzme u 50. kopiji, a posle nje svaka 50. po redu
            check("aba", n1, &s2, 1, n1 / 50);
        }
    }

    /// Sve reči do četiri slova nad a i b, sve male vrednosti n1.
    #[test]
    fn every_small_input() {
        let words: Vec<String> = (1..=4)
            .flat_map(|n| {
                (0..1 << n).map(move |bits: u32| {
                    (0..n)
                        .map(|i| if bits >> i & 1 == 1 { 'b' } else { 'a' })
                        .collect()
                })
            })
            .collect();
        for s1 in &words {
            for s2 in &words {
                for n1 in 1..=9 {
                    for n2 in 1..=2 {
                        check(s1, n1, s2, n2, by_definition(s1, n1, s2, n2));
                    }
                }
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut below = random();
        for round in 0..3_000 {
            let letters = [1, 2, 4, 26][round % 4];
            let longest = [5, 20, 100][round / 4 % 3];
            let (s1, s2) = (
                word(&mut below, longest, letters),
                word(&mut below, longest, letters),
            );
            let (n1, n2) = (1 + below(60) as i32, 1 + below(4) as i32);
            check(&s1, n1, &s2, n2, by_definition(&s1, n1, &s2, n2));
        }
    }

    /// Mnogo kopija: krug se obiđe hiljadama puta, i ostatak nije nula.
    #[test]
    fn many_copies() {
        let mut below = random();
        for round in 0..400 {
            let letters = [2, 3, 5, 8][round % 4];
            let (s1, s2) = (
                word(&mut below, 100, letters),
                word(&mut below, 100, letters),
            );
            let n1 = 3_000 - below(1_000) as i32;
            let n2 = 1 + below(5) as i32;
            // prolaz bez prečica je ovde uzor; sam je proveren iznad
            let expected = letter_by_letter::get_max_repetitions(s1.clone(), n1, s2.clone(), n2);
            check(&s1, n1, &s2, n2, expected);
        }
    }
}
