//! LeetCode 187: Repeated DNA Sequences.
//! https://leetcode.com/problems/repeated-dna-sequences/
//!
//! Dat je tekst od slova A, C, G i T. Vrati sve delove dužine 10 koji se u
//! njemu javljaju više od jednom, svaki po jednom, bilo kojim redom.

pub mod earlier_windows;
pub mod sorted_codes;
pub mod text_counts;
pub mod two_bit_table;

pub type Solver = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    (
        "earlier_windows",
        earlier_windows::find_repeated_dna_sequences,
    ),
    ("text_counts", text_counts::find_repeated_dna_sequences),
    ("sorted_codes", sorted_codes::find_repeated_dna_sequences),
    ("two_bit_table", two_bit_table::find_repeated_dna_sequences),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled odgovora nije bitan, pa se porede uređeni. Duplikat u
    /// odgovoru ostaje vidljiv, jer se ne izbacuje.
    fn check(s: &str, expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(s.to_string());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {s}");
        }
    }

    /// Nezavisno od rešenja: prvo mesto i poslednje mesto se razlikuju.
    fn expected(s: &str) -> Vec<&str> {
        let windows = (10..=s.len()).map(|end| (end - 10, &s[end - 10..end]));
        let mut all: Vec<&str> = windows
            .filter(|&(at, w)| s.find(w) == Some(at) && s.rfind(w) != Some(at))
            .map(|(_, w)| w)
            .collect();
        all.sort_unstable();
        all
    }

    /// Mali generator, da testovi ne zavise od paketa sa strane.
    fn random(seed: u64) -> impl FnMut(usize) -> usize {
        let mut state = seed;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 11) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            "AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT",
            &["AAAAACCCCC", "CCCCCAAAAA"],
        );
        check("AAAAAAAAAAAAA", &["AAAAAAAAAA"]);
    }

    /// Kraći od prozora, tačno jedan prozor, i prvi mogući par.
    #[test]
    fn around_ten_letters() {
        check("A", &[]);
        check("AAAAAAAAA", &[]);
        check("AAAAAAAAAA", &[]);
        check("AAAAAAAAAAA", &["AAAAAAAAAA"]);
        check("ACGTACGTACG", &[]);
    }

    #[test]
    fn overlapping_and_third_time() {
        check("ACACACACACACACGT", &["ACACACACAC", "CACACACACA"]);
        // tri puta, bez preklapanja
        let s = "ACGTTGCAAC".repeat(3);
        let windows: Vec<String> = (0..10).map(|k| s[k..k + 10].to_string()).collect();
        check(&s, &windows.iter().map(String::as_str).collect::<Vec<_>>());
    }

    /// Prozori koji se razlikuju samo u prvom ili samo u poslednjem slovu:
    /// tu greši pogrešna maska.
    #[test]
    fn differ_in_one_letter() {
        check("ACCCCCCCCCAGGCCCCCCCCCA", &["CCCCCCCCCA"]);
        check("GTTTTTTTTTAGTTTTTTTTTC", &["GTTTTTTTTT"]);
    }

    /// Dva bita iz ASCII koda razlikuju sva četiri slova.
    #[test]
    fn letters_have_distinct_pairs() {
        assert_eq!([b'A', b'C', b'T', b'G'].map(|b| b >> 1 & 3), [0, 1, 2, 3]);
    }

    #[test]
    fn random_agree() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..3_000 {
            let letters = 1 + round % 4;
            let piece: Vec<u8> = (0..1 + next(14)).map(|_| b"ACGT"[next(letters)]).collect();
            let len = next(80);
            // ponavljanje komada, uz pokoje promenjeno slovo
            let s: String = (0..len)
                .map(|at| match next(20) {
                    0 => char::from(b"ACGT"[next(4)]),
                    _ => char::from(piece[at % piece.len()]),
                })
                .collect();
            check(&s, &expected(&s));
        }
    }

    /// 100.000 slova. Gruba sila ovde traje predugo, pa se porede ostala tri.
    #[test]
    fn longest_input() {
        let mut next = random(7);
        let s: String = (0..100_000).map(|_| char::from(b"ACGT"[next(4)])).collect();
        let [mut a, mut b, mut c] =
            [SOLUTIONS[1].1, SOLUTIONS[2].1, SOLUTIONS[3].1].map(|solve| solve(s.clone()));
        a.sort_unstable();
        b.sort_unstable();
        c.sort_unstable();
        assert!(a.len() > 1_000);
        assert_eq!(a, b);
        assert_eq!(a, c);
        check(&"G".repeat(100_000)[..3_000], &["GGGGGGGGGG"]);
    }
}
