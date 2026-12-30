//! LeetCode 433: Minimum Genetic Mutation.
//! https://leetcode.com/problems/minimum-genetic-mutation/
//!
//! Gen je tekst od 8 slova iz azbuke A, C, G, T. Jedna mutacija menja jedno
//! slovo, a gen koji nastane mora da bude na spisku `bank`. Koliko je
//! najmanje mutacija od početnog do ciljnog gena? Ako puta nema, −1. Na
//! spisku je od 0 do 10 gena, a početni ne mora da bude među njima.

pub mod bank_scan;
pub mod bidirectional;
pub mod letter_swap;
pub mod packed_xor;

pub type Solution = fn(String, String, Vec<String>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("bank_scan", bank_scan::min_mutation),
    ("letter_swap", letter_swap::min_mutation),
    ("bidirectional", bidirectional::min_mutation),
    ("packed_xor", packed_xor::min_mutation),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(start: &str, end: &str, bank: &[&str], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let list = bank.iter().map(|g| g.to_string()).collect();
            let got = solve(start.into(), end.into(), list);
            assert_eq!(got, expected, "{name}: {start} -> {end}, {bank:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("AACCGGTT", "AACCGGTA", &["AACCGGTA"], 1);
        let bank = ["AACCGGTA", "AACCGCTA", "AAACGGTA"];
        check("AACCGGTT", "AAACGGTA", &bank, 2);
        let bank = ["AAAACCCC", "AAACCCCC", "AACCCCCC"];
        check("AAAAACCC", "AACCCCCC", &bank, 3);
    }

    #[test]
    fn borders() {
        // prazan spisak, i cilj kog u spisku nema
        check("AACCGGTT", "AACCGGTA", &[], -1);
        check("AACCGGTT", "AACCGGTA", &["AACCGGTC"], -1);
        // cilj postoji, ali do njega se ne stiže
        check("AACCGGTT", "AAAAAAAA", &["AACCGGTA", "AAAAAAAA"], -1);
        // početak jednak cilju: nijedna mutacija, bez obzira na spisak
        check("AACCGGTT", "AACCGGTT", &[], 0);
        check("AACCGGTT", "AACCGGTT", &["AACCGGTT", "AACCGGTA"], 0);
        // početni gen je i na spisku, i jedan gen je tu dvaput
        let bank = ["AACCGGTT", "AACCGGTA", "AACCGGTA", "AAACGGTA"];
        check("AACCGGTT", "AAACGGTA", &bank, 2);
        // dva slova razlike, a treba tri mutacije: prečice nisu na spisku
        let bank = ["AACCGGTC", "AAACGGTC", "AAACGGTA"];
        check("AACCGGTT", "AAACGGTA", &bank, 3);
    }

    /// Ceo spisak je jedan lanac, i svi geni su potrebni.
    #[test]
    fn longest_chain() {
        let bank = [
            "CAAAAAAA", "CCAAAAAA", "CCCAAAAA", "CCCCAAAA", "CCCCCAAA", "CCCCCCAA", "CCCCCCCA",
            "CCCCCCCC", "GCCCCCCC", "GGCCCCCC",
        ];
        check("AAAAAAAA", "GGCCCCCC", &bank, 10);
        let mut mixed = bank;
        mixed.reverse();
        mixed.swap(1, 6);
        check("AAAAAAAA", "GGCCCCCC", &mixed, 10);
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    /// Uzor bez reda: udaljenosti se popravljaju dok ima šta.
    fn expected(start: &str, end: &str, bank: &[String]) -> i32 {
        let near = |a: &str, b: &str| (0..8).filter(|&i| a[i..=i] != b[i..=i]).count() == 1;
        let mut all: Vec<(&str, i32)> = bank.iter().map(|g| (g.as_str(), 99)).collect();
        all.push((start, 0));
        let mut changed = true;
        while changed {
            changed = false;
            for i in 0..all.len() {
                for j in 0..all.len() {
                    if all[i].1 + 1 < all[j].1 && near(all[i].0, all[j].0) {
                        all[j].1 = all[i].1 + 1;
                        changed = true;
                    }
                }
            }
        }
        let best = all.iter().filter(|g| g.0 == end).map(|g| g.1).min();
        best.filter(|&d| d < 99).unwrap_or(-1)
    }

    /// Menja se samo nekoliko mesta, da susedi ne budu retki.
    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        let mut seen = [0_usize; 12];
        for round in 0..30_000 {
            let (places, letters) = (2 + rng.below(4), 2 + rng.below(3));
            let gene = |rng: &mut Rng| -> String {
                let mut g = *b"AACCGGTT";
                for spot in g.iter_mut().take(places) {
                    *spot = b"ACGT"[rng.below(letters)];
                }
                String::from_utf8(g.to_vec()).unwrap()
            };
            let bank: Vec<String> = (0..rng.below(11)).map(|_| gene(&mut rng)).collect();
            let start = gene(&mut rng);
            let end = if bank.is_empty() || round % 5 == 0 {
                gene(&mut rng)
            } else {
                bank[rng.below(bank.len())].clone()
            };
            let want = expected(&start, &end, &bank);
            seen[(want + 1) as usize] += 1;
            let refs: Vec<&str> = bank.iter().map(String::as_str).collect();
            check(&start, &end, &refs, want);
        }
        // I nedostižni, i nula, i duži putevi su zaista probani.
        assert!(seen[..6].iter().all(|&k| k > 50), "{seen:?}");
    }

    /// Mnogo veći spisak nego što zadatak dozvoljava, kao u merenju.
    #[test]
    fn larger_than_allowed() {
        let mut rng = Rng(7);
        for _ in 0..40 {
            let gene = |rng: &mut Rng| -> String {
                (0..8)
                    .map(|i| b"ACGT"[if i < 5 { rng.below(4) } else { 0 }] as char)
                    .collect()
            };
            let bank: Vec<String> = (0..150).map(|_| gene(&mut rng)).collect();
            let (start, end) = (gene(&mut rng), bank[3].clone());
            let refs: Vec<&str> = bank.iter().map(String::as_str).collect();
            check(&start, &end, &refs, expected(&start, &end, &bank));
        }
    }
}
