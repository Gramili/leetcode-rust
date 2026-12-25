//! LeetCode 331: Verify Preorder Serialization of a Binary Tree.
//! https://leetcode.com/problems/verify-preorder-serialization-of-a-binary-tree/
//!
//! Dat je tekst od delova razdvojenih zarezom: ceo broj, ili `#` za prazno
//! mesto. Da li je to ispravan zapis nekog binarnog stabla redom čvor, levo,
//! desno? Stablo ne treba praviti. Tekst ima od 1 do 10^4 znakova, brojevi su
//! od 0 do 100, i zarezi su uvek na svom mestu (nema praznog dela).

pub mod folding;
pub mod free_spots;
pub mod recursion;

pub type Solver = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recursion", recursion::is_valid_serialization),
    ("folding", folding::is_valid_serialization),
    ("free_spots", free_spots::is_valid_serialization),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(text: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(text.to_string()), expected, "{name}: {text}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("9,3,4,#,#,1,#,#,2,#,6,#,#", true);
        check("1,#", false);
        check("9,#,#,1", false);
    }

    #[test]
    fn small_cases() {
        check("#", true);
        check("7", false);
        check("0,#,#", true);
        check("100,#,#", true);
        check("#,#", false);
        check("#,1,#,#", false);
        check("1,#,#,#", false);
        check("#,#,#", false);
    }

    /// Taraba je za jednu više od brojeva, ali se stablo zatvori pre kraja.
    #[test]
    fn right_count_wrong_order() {
        check("4,2,#,7,#,#,#,1,#", false);
        check("1,#,#,2,#", false);
        check("#,1,#", false);
        check("#,#,1", false);
    }

    /// Svi zapisi do 11 delova, naspram spiska svih stabala te veličine.
    #[test]
    fn every_short_text() {
        // trees[k] su zapisi svih stabala sa k čvorova
        let mut trees: Vec<Vec<String>> = vec![vec!["#".to_string()]];
        for nodes in 1..=5 {
            let mut all = Vec::new();
            for left in 0..nodes {
                for l in &trees[left] {
                    for r in &trees[nodes - 1 - left] {
                        all.push(format!("1,{l},{r}"));
                    }
                }
            }
            trees.push(all);
        }
        let valid: HashSet<String> = trees.into_iter().flatten().collect();
        assert_eq!(valid.len(), 1 + 1 + 2 + 5 + 14 + 42);
        for length in 1..=11 {
            for bits in 0..1_u32 << length {
                let parts: Vec<&str> = (0..length)
                    .map(|i| if bits >> i & 1 == 1 { "1" } else { "#" })
                    .collect();
                let text = parts.join(",");
                check(&text, valid.contains(&text));
            }
        }
    }

    /// Najduži tekstovi, na niti sa podrazumevanim stackom od 2 MB.
    #[test]
    fn largest_allowed() {
        // 9.999 znakova, i nijedno mesto nije zatvoreno
        check(&vec!["1"; 5_000].join(","), false);
        // levi lanac: svi brojevi, pa sve tarabe
        let mut left = vec!["1"; 2_499];
        left.extend(["#"; 2_500]);
        assert!(left.join(",").len() <= 10_000);
        check(&left.join(","), true);
        check(&left[..left.len() - 1].join(","), false);
        // desni lanac: 1,#,1,#,...,#
        let mut right = ["1", "#"].repeat(2_499);
        right.push("#");
        check(&right.join(","), true);
        right.push("#");
        check(&right.join(","), false);
    }

    /// Ispravan zapis slučajnog stabla, pa isti sa jednom izmenom. Uzor broji
    /// po definiciji: stablo se završi kad tarabe prvi put preteknu brojeve.
    #[test]
    fn random_trees() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..5_000 {
            // Slučajno stablo: dok ima mesta, na svako staje broj ili taraba.
            let (mut parts, mut nodes, mut open) = (Vec::new(), below(60), 1);
            while open > 0 {
                if nodes > 0 && (open == 1 || below(2) == 0) {
                    parts.push(below(101).to_string());
                    (nodes, open) = (nodes - 1, open + 1);
                } else {
                    parts.push("#".to_string());
                    open -= 1;
                }
            }
            check(&parts.join(","), true);
            match below(3) {
                0 => drop(parts.pop()),
                1 => parts.push(["#", "5"][below(2)].to_string()),
                _ => {
                    let (a, b) = (below(parts.len()), below(parts.len()));
                    parts.swap(a, b);
                }
            }
            if parts.is_empty() {
                continue;
            }
            let ends = |count: usize| {
                let marks = parts[..count].iter().filter(|p| *p == "#").count();
                2 * marks == count + 1
            };
            let first = (1..=parts.len()).find(|&count| ends(count));
            check(&parts.join(","), first == Some(parts.len()));
        }
    }
}
