//! LeetCode 244: Shortest Word Distance II.
//! https://leetcode.com/problems/shortest-word-distance-ii/
//!
//! Napravi strukturu `WordDistance` nad spiskom reči, sa upitom
//! `shortest(word1, word2)`: najmanje rastojanje između dve različite reči
//! iz spiska. Spisak ima do 3 · 10^4 reči, a upita je najviše 5000.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `WordDistance`, a
//! `SOLUTIONS` za svaku daje funkciju koja je napravi i postavi sve upite.

pub mod binary_search;
pub mod galloping;
pub mod scan;
pub mod two_pointers;

pub type Query = (String, String);

/// Napravi strukturu, postavi sve upite i vrati odgovore.
pub type Runner = fn(Vec<String>, Vec<Query>) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |words: Vec<String>, queries: Vec<Query>| -> Vec<i32> {
            let distance = $module::WordDistance::new(words);
            let ask = |(a, b)| distance.shortest(a, b);
            queries.into_iter().map(ask).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan", runner!(scan)),
    ("two_pointers", runner!(two_pointers)),
    ("binary_search", runner!(binary_search)),
    ("galloping", runner!(galloping)),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn list(text: &str) -> Vec<String> {
        text.split_whitespace().map(String::from).collect()
    }

    /// Svaki upit se postavlja u oba redosleda; odgovor mora da bude isti.
    fn check(words: &[String], queries: &[(&str, &str)], expected: &[i32]) {
        for (name, run) in SOLUTIONS {
            let there: Vec<Query> = queries.iter().map(|q| (q.0.into(), q.1.into())).collect();
            let back = there.iter().cloned().map(|(a, b)| (b, a)).collect();
            assert_eq!(run(words.to_vec(), there), expected, "{name}: {queries:?}");
            assert_eq!(run(words.to_vec(), back), expected, "{name}: obrnuto");
        }
    }

    /// Uzor: svi parovi mesta.
    fn reference(words: &[String], a: &str, b: &str) -> i32 {
        let places = |w: &str| -> Vec<i32> {
            (0..words.len() as i32)
                .filter(|&i| words[i as usize] == w)
                .collect()
        };
        let (a, b) = (places(a), places(b));
        let all = a.iter().flat_map(|x| b.iter().map(move |y| (x - y).abs()));
        all.min().unwrap()
    }

    #[test]
    fn leetcode_example() {
        let words = list("practice makes perfect coding makes");
        let queries = [("coding", "practice"), ("makes", "coding")];
        check(&words, &queries, &[3, 1]);
    }

    #[test]
    fn borders() {
        check(&list("a b"), &[("a", "b"), ("a", "b")], &[1, 1]);
        // ređa reč je pre svih, između i posle svih pojava češće
        check(&list("r x x c c c c"), &[("r", "c")], &[3]);
        check(&list("c c c c x r"), &[("r", "c")], &[2]);
        check(&list("c c c x x r x c c"), &[("r", "c")], &[2]);
        // drugo mesto ređe reči je iza svih mesta češće
        check(&list("r x x x c c c x r"), &[("r", "c")], &[2]);
        // bolji par daje tek poslednje mesto
        check(&list("r x x c x x x c x x r c"), &[("r", "c")], &[1]);
        check(&list("a"), &[], &[]);
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..5_000 {
            let (n, kinds) = (2 + random.below(60), 2 + random.below(6));
            // kvadrat: mali brojevi su mnogo češći, pa su dužine nejednake
            let mut words: Vec<String> = (0..n)
                .map(|_| format!("w{}", random.below(kinds) * random.below(kinds) / kinds))
                .collect();
            words[0] = "w0".into();
            words[n - 1] = "w1".into();
            let mut known = words.clone();
            known.sort();
            known.dedup();
            let mut queries = Vec::new();
            for i in 0..known.len() {
                for j in i + 1..known.len() {
                    queries.push((known[i].as_str(), known[j].as_str()));
                }
            }
            let expected: Vec<i32> = queries
                .iter()
                .map(|q| reference(&words, q.0, q.1))
                .collect();
            check(&words, &queries, &expected);
        }
    }

    /// Svaka dužina spiska i svako mesto: skokovi ne smeju da promaše granicu.
    #[test]
    fn every_boundary() {
        for n in 1..40 {
            for at in 0..=n {
                let mut words = vec!["c".to_string(); n];
                words.insert(at, "r".into());
                check(&words, &[("r", "c")], &[1]);
            }
        }
    }

    /// Najveća ograničenja: 30.000 reči i 5000 upita.
    #[test]
    fn largest() {
        let mut random = Random(77);
        let words: Vec<String> = (0..30_000)
            .map(|i| match i % 3 {
                0 => "prva".into(),
                1 => format!("w{}", random.below(200)),
                _ => "druga".into(),
            })
            .collect();
        let mut queries: Vec<Query> = vec![("prva".into(), "druga".into())];
        while queries.len() < 5_000 {
            let (a, b) = (random.below(200), random.below(200));
            if a != b {
                queries.push((format!("w{a}"), format!("w{b}")));
            }
        }
        let expected: Vec<i32> = queries[..100]
            .iter()
            .map(|q| reference(&words, &q.0, &q.1))
            .collect();
        let all = two_pointers_answers(&words, &queries);
        assert_eq!(all[..100], expected);
        for (name, run) in SOLUTIONS {
            // prolaz za svaki upit je spor bez optimizacije, pa dobija deo
            let part = if name == "scan" { 100 } else { queries.len() };
            let got = run(words.clone(), queries[..part].to_vec());
            assert_eq!(got, all[..part], "{name}");
        }
    }

    fn two_pointers_answers(words: &[String], queries: &[Query]) -> Vec<i32> {
        SOLUTIONS[1].1(words.to_vec(), queries.to_vec())
    }
}
