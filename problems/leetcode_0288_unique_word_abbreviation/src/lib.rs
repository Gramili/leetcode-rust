//! LeetCode 288: Unique Word Abbreviation.
//! https://leetcode.com/problems/unique-word-abbreviation/
//!
//! Skraćenica reči je prvo slovo, broj izostavljenih i poslednje slovo.
//! Struktura `ValidWordAbbr` nad rečnikom odgovara da li neka **druga** reč
//! iz rečnika ima istu skraćenicu. Reči je do 3 · 10^4, dužine do 20 malih
//! slova, a upita najviše 5000.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `ValidWordAbbr`, a
//! `SOLUTIONS` za svaku daje funkciju koja je napravi i postavi sve upite.

pub mod groups;
pub mod one_word;
pub mod scan;
pub mod table;

/// Napravi strukturu, postavi sve upite i vrati odgovore.
pub type Runner = fn(Vec<String>, Vec<String>) -> Vec<bool>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |dictionary: Vec<String>, queries: Vec<String>| -> Vec<bool> {
            let short = $module::ValidWordAbbr::new(dictionary);
            queries.into_iter().map(|w| short.is_unique(w)).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan", runner!(scan)),
    ("groups", runner!(groups)),
    ("one_word", runner!(one_word)),
    ("table", runner!(table)),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn list(text: &str) -> Vec<String> {
        text.split_whitespace().map(String::from).collect()
    }

    fn check(dictionary: &str, queries: &str, expected: &[bool]) {
        for (name, run) in SOLUTIONS {
            let got = run(list(dictionary), list(queries));
            assert_eq!(got, expected, "{name}: {dictionary:?} {queries:?}");
        }
    }

    /// Uzor: skraćenica kao tekst, za svaki par ispočetka.
    fn expected(dictionary: &[String], word: &str) -> bool {
        let short = |w: &str| {
            let letters: Vec<char> = w.chars().collect();
            match letters.as_slice() {
                [first, middle @ .., last] if !middle.is_empty() => {
                    format!("{first}{}{last}", middle.len())
                }
                _ => w.to_string(),
            }
        };
        (dictionary.iter()).all(|w| w == word || short(w) != short(word))
    }

    #[test]
    fn leetcode_example() {
        check(
            "deer door cake card",
            "dear cart cane make cake",
            &[false, true, false, true, true],
        );
    }

    #[test]
    fn repeated_words() {
        // ista reč više puta nije sukob, ni sa sobom ni sa trećom pojavom
        check("cake cake cake", "cake cane", &[true, false]);
        // sporna skraćenica ostaje sporna i kad se vlasnik ponovi
        check("door deer door", "door deer dear", &[false, false, false]);
        check("door door deer deer", "door", &[false]);
    }

    #[test]
    fn short_words() {
        // do dva slova je skraćenica sama reč
        check("a ab aa", "a b ab aa ba", &[true, true, true, true, true]);
        // a1a i aa i a su tri različite skraćenice
        check("a aa aba", "a aa aca aba", &[true, true, false, true]);
    }

    #[test]
    fn longest_words() {
        let long = format!("z{}z", "b".repeat(18));
        let other = format!("z{}z", "c".repeat(18));
        check(&long, &format!("{long} {other} zz"), &[true, false, true]);
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }

        fn word(&mut self, longest: usize, kinds: usize) -> String {
            (0..1 + self.below(longest))
                .map(|_| char::from(b'a' + self.below(kinds) as u8))
                .collect()
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..5_000 {
            let (n, kinds) = (1 + random.below(12), 1 + random.below(4));
            let words: Vec<String> = (0..n).map(|_| random.word(5, kinds)).collect();
            let mut queries = words.clone();
            queries.extend((0..10).map(|_| random.word(5, kinds)));
            let want: Vec<bool> = queries.iter().map(|w| expected(&words, w)).collect();
            for (name, run) in SOLUTIONS {
                let got = run(words.clone(), queries.clone());
                assert_eq!(got, want, "{name}: {words:?}");
            }
        }
    }

    /// Najveća ograničenja: 30.000 reči i 5000 upita.
    #[test]
    fn largest() {
        let mut random = Random(77);
        let words: Vec<String> = (0..30_000).map(|_| random.word(20, 26)).collect();
        let queries: Vec<String> = (0..5_000)
            .map(|i| {
                if i % 2 == 0 {
                    words[i].clone()
                } else {
                    random.word(20, 26)
                }
            })
            .collect();
        let all = SOLUTIONS[3].1(words.clone(), queries.clone());
        let want: Vec<bool> = queries[..60].iter().map(|w| expected(&words, w)).collect();
        assert_eq!(all[..60], want);
        assert!(all.contains(&true) && all.contains(&false));
        for (name, run) in SOLUTIONS {
            // prolaz za svaki upit je spor bez optimizacije, pa dobija deo
            let part = if name == "scan" { 200 } else { queries.len() };
            let got = run(words.clone(), queries[..part].to_vec());
            assert_eq!(got, all[..part], "{name}");
        }
    }
}
