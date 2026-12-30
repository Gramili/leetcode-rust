//! LeetCode 411: Minimum Unique Word Abbreviation.
//! https://leetcode.com/problems/minimum-unique-word-abbreviation/
//!
//! Nađi najkraću skraćenicu reči `target` koja ne odgovara nijednoj reči iz
//! `dictionary`. Ceo broj se u dužinu računa kao jedan znak. Reč ima od 1 do
//! 21 malo slovo, rečnik do 1000 reči od 1 do 100 slova, i važi
//! log2(m) + n <= 21 za m reči u rečniku i n slova u `target`.
//! Najkraćih može biti više, i svaka je dobar odgovor.

pub mod all_masks;
pub mod by_length;
pub mod pruned_search;

pub type Solution = fn(String, Vec<String>) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("by_length", by_length::min_abbreviation),
    ("all_masks", all_masks::min_abbreviation),
    ("pruned_search", pruned_search::min_abbreviation),
];

#[cfg(test)]
mod tests {
    use super::*;

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }

        fn word(&mut self, n: usize, letters: usize) -> String {
            (0..n)
                .map(|_| char::from(b'a' + self.below(letters) as u8))
                .collect()
        }
    }

    /// Delovi skraćenice: `Ok` je slovo, `Err` broj sakrivenih.
    fn parts(abbr: &str) -> Vec<Result<u8, usize>> {
        abbr.as_bytes()
            .chunk_by(|a, b| a.is_ascii_digit() && b.is_ascii_digit())
            .map(|run| {
                if run[0].is_ascii_digit() {
                    assert_ne!(run[0], b'0', "vodeća nula: {abbr}");
                    Err(std::str::from_utf8(run).unwrap().parse().unwrap())
                } else {
                    Ok(run[0])
                }
            })
            .collect()
    }

    /// Po definiciji: raširi skraćenicu u obrazac sa rupama, pa uporedi.
    fn fits(word: &str, abbr: &str) -> bool {
        let pattern: Vec<Option<u8>> = parts(abbr)
            .into_iter()
            .flat_map(|part| match part {
                Ok(letter) => vec![Some(letter)],
                Err(count) => vec![None; count],
            })
            .collect();
        pattern.len() == word.len()
            && pattern
                .iter()
                .zip(word.bytes())
                .all(|(p, b)| p.is_none_or(|p| p == b))
    }

    /// Najmanja dužina, bez maski: rekurzija bira koliko slova da sakrije,
    /// pa zadrži jedno, i svaku gotovu skraćenicu proverava po definiciji.
    fn shortest(target: &str, dictionary: &[String]) -> usize {
        fn go(left: &str, text: String, length: usize, end: &mut dyn FnMut(String, usize)) {
            if left.is_empty() {
                return end(text, length);
            }
            end(format!("{text}{}", left.len()), length + 1);
            for skip in 0..left.len() {
                let number = if skip > 0 {
                    skip.to_string()
                } else {
                    String::new()
                };
                let next = format!("{text}{number}{}", &left[skip..=skip]);
                go(
                    &left[skip + 1..],
                    next,
                    length + 1 + usize::from(skip > 0),
                    end,
                );
            }
        }
        let mut best = usize::MAX;
        go(target, String::new(), 0, &mut |abbr, length| {
            if length < best && !dictionary.iter().any(|w| fits(w, &abbr)) {
                best = length;
            }
        });
        best
    }

    /// Odgovora može biti više, pa se proverava da skraćenica pripada reči,
    /// da ne odgovara nijednoj iz rečnika, i da ima traženu dužinu.
    fn check_length(target: &str, dictionary: &[String], length: usize) {
        for (name, solve) in SOLUTIONS {
            let abbr = solve(target.to_string(), dictionary.to_vec());
            let place = format!("{name}: {target} {dictionary:?} -> {abbr}");
            assert!(fits(target, &abbr), "{place}");
            assert!(!dictionary.iter().any(|w| fits(w, &abbr)), "{place}");
            assert_eq!(parts(&abbr).len(), length, "{place}");
        }
    }

    fn check(target: &str, dictionary: &[&str], length: usize) {
        let dictionary: Vec<String> = dictionary.iter().map(|w| w.to_string()).collect();
        assert_eq!(shortest(target, &dictionary), length, "{target}");
        check_length(target, &dictionary, length);
    }

    #[test]
    fn leetcode_examples() {
        check("apple", &["blade"], 2); // samo a4: e je i na kraju reči blade
        check("apple", &["blade", "plain", "amber"], 3);
    }

    #[test]
    fn nothing_to_distinguish() {
        check("apple", &[], 1);
        check("a", &[], 1);
        // sve reči su druge dužine, i kraće i duže
        check("apple", &["appl", "apples", "a", "p"], 1);
        // broj od dve cifre je i dalje jedan znak
        check("abcdefghijkl", &[], 1);
    }

    #[test]
    fn borders() {
        check("a", &["b"], 1);
        check("ab", &["aa", "bb"], 2);
        // razlika je samo u jednom slovu: na kraju, na početku, u sredini
        check("aaaaa", &["aaaab"], 2);
        check("aaaaa", &["baaaa"], 2);
        check("aaaaa", &["aabaa"], 3);
        // svako slovo mora da ostane
        check("aaaa", &["baaa", "abaa", "aaba", "aaab"], 4);
        // iste reči u rečniku
        check("aaaaa", &["aabaa", "aabaa"], 3);
        check("abcdefghijkl", &["abcdefghijkx", "xbcdefghijkl"], 3); // a10l
    }

    /// Najmanje zadržanih slova ne daje uvek najkraću skraćenicu: dva slova
    /// su dovoljna samo kao 1p1l1, a tri daju app2.
    #[test]
    fn fewest_letters_is_not_shortest() {
        check("apple", &["ample", "oppie", "apnee", "pear"], 4);
        let words: Vec<String> = ["ample", "oppie", "apnee", "pear"].map(String::from).into();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve("apple".into(), words.clone()), "app2", "{name}");
        }
    }

    /// Ključna tvrdnja: skraćenica odgovara drugoj reči iste dužine tačno
    /// kad maska zadržanih slova ne seče masku razlika.
    #[test]
    fn mask_rule() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..300 {
            let n = 1 + random.below(8);
            let (a, b) = (random.word(n, 2), random.word(n, 2));
            let diff = (0..n)
                .filter(|&i| a.as_bytes()[i] != b.as_bytes()[i])
                .fold(0_u32, |d, i| d | 1 << i);
            for kept in 0..1_u32 << n {
                let pieces: Vec<bool> = (0..n).map(|i| kept >> i & 1 == 1).collect();
                let mut at = 0;
                let mut abbr = String::new();
                for run in pieces.chunk_by(|x, y| x == y) {
                    if run[0] {
                        abbr += &a[at..at + run.len()];
                    } else {
                        abbr += &run.len().to_string();
                    }
                    at += run.len();
                }
                assert_eq!(!fits(&b, &abbr), kept & diff != 0, "{a} {b} {abbr}");
            }
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..3_000 {
            let (n, letters) = (1 + random.below(9), 2 + random.below(3));
            let target = random.word(n, letters);
            let dictionary: Vec<String> = (0..random.below(14))
                .map(|_| match random.below(4) {
                    0 => {
                        let other = 1 + random.below(10);
                        random.word(other, letters)
                    }
                    // skoro ista reč: jedno ili dva izmenjena slova
                    1 | 2 => {
                        let mut near = target.clone().into_bytes();
                        for _ in 0..1 + random.below(2) {
                            near[random.below(n)] = b'a' + random.below(letters) as u8;
                        }
                        String::from_utf8(near).unwrap()
                    }
                    _ => random.word(n, letters),
                })
                .filter(|w| *w != target)
                .collect();
            check_length(&target, &dictionary, shortest(&target, &dictionary));
        }
    }

    /// Granice: log2(m) + n <= 21, od jedne reči do hiljadu.
    #[test]
    fn largest() {
        let mut random = Random(0xD1B5_4A32_D192_ED03);
        for (n, m) in [(21, 1), (17, 16), (14, 128), (11, 1_000)] {
            let target = "a".repeat(n);
            let dictionary: Vec<String> = (0..m)
                .map(|_| {
                    let mut near = target.clone().into_bytes();
                    let first = random.below(n);
                    near[first] = b'b';
                    for _ in 0..2 {
                        near[random.below(n)] = b'b';
                    }
                    String::from_utf8(near).unwrap()
                })
                .collect();
            let best = all_masks::min_abbreviation(target.clone(), dictionary.clone());
            check_length(&target, &dictionary, parts(&best).len());
        }
        // duge reči u rečniku, i cela reč kao jedini odgovor
        check_length("ab", &["c".repeat(100), "ac".into(), "bb".into()], 2);
        let target = "a".repeat(11);
        let single: Vec<String> = (0..11)
            .map(|i| {
                let mut w = target.clone().into_bytes();
                w[i] = b'b';
                String::from_utf8(w).unwrap()
            })
            .collect();
        check_length(&target, &single, 11);
    }
}
