//! Isti tekst, a mnogo različitih reči: pretraga od početka, indeks trojki, i
//! uređen niz svih završetaka, napravljen sortiranjem ili udvostručavanjem.

pub mod scan;
pub mod sorted;
pub mod suffix_array;
pub mod trigrams;

/// Zajednički oblik, za testove i merenje.
pub trait Search {
    fn make(text: &str) -> Self;
    fn places(&self, word: &str) -> Vec<usize>;
}

macro_rules! search {
    ($($name:ty),*) => {$(
        impl Search for $name {
            fn make(text: &str) -> Self {
                Self::new(text)
            }
            fn places(&self, word: &str) -> Vec<usize> {
                self.find_all(word)
            }
        }
    )*};
}
search!(scan::Text, trigrams::Text, sorted::Text, suffix_array::Text);

#[cfg(test)]
mod tests {
    use super::{Search, scan, sorted, suffix_array, trigrams};
    use std::collections::HashMap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
        fn text(&mut self, letters: &[char], len: usize) -> String {
            (0..len)
                .map(|_| letters[self.below(letters.len())])
                .collect()
        }
    }

    /// Merilo gleda samo početke slova, jedan po jedan.
    fn expected(text: &str, word: &str) -> Vec<usize> {
        if word.is_empty() {
            return Vec::new();
        }
        text.char_indices()
            .map(|(at, _)| at)
            .filter(|&at| text[at..].starts_with(word))
            .collect()
    }

    fn check<S: Search>(text: &str, words: &[String]) {
        let index = S::make(text);
        for word in words {
            assert_eq!(index.places(word), expected(text, word), "{text} / {word}");
        }
    }

    fn check_all(text: &str, words: &[String]) {
        check::<scan::Text>(text, words);
        check::<trigrams::Text>(text, words);
        check::<sorted::Text>(text, words);
        check::<suffix_array::Text>(text, words);
    }

    const ALPHABETS: [&[char]; 4] = [
        &['a'],
        &['a', 'b'],
        &['a', 'š', 'č', 'ć', ' '],
        &['a', 'b', 'c', 'd', 'e', 'f', '日', '🦀'],
    ];

    #[test]
    fn same_as_letter_by_letter() {
        let mut random = Random(77);
        for letters in ALPHABETS {
            for len in (0..40).chain([100, 300]) {
                let text = random.text(letters, len);
                let mut words = vec![String::new(), text.clone(), format!("{text}a")];
                for size in 1..9 {
                    words.push(random.text(letters, size));
                }
                check_all(&text, &words);
            }
        }
    }

    /// Udvostručavanje i sortiranje daju isti redosled: ista pitanja za svaki
    /// završetak, i isto za tekst od samih istih slova.
    #[test]
    fn every_tail_is_found() {
        let mut random = Random(5);
        for letters in ALPHABETS {
            let text = random.text(letters, 200);
            let tails: Vec<String> = text
                .char_indices()
                .map(|(at, _)| text[at..].to_string())
                .collect();
            check_all(&text, &tails);
        }
    }

    /// Najduže ponavljanje, prema svim parovima delova.
    #[test]
    fn longest_repeat_is_longest() {
        let mut random = Random(31);
        for letters in ALPHABETS {
            for len in 0..45 {
                let text = random.text(letters, len);
                let mut seen: HashMap<&str, usize> = HashMap::new();
                let mut edges: Vec<usize> = text.char_indices().map(|(at, _)| at).collect();
                edges.push(text.len());
                for (i, &from) in edges.iter().enumerate() {
                    for &to in &edges[i + 1..] {
                        *seen.entry(&text[from..to]).or_default() += 1;
                    }
                }
                let repeated = seen.iter().filter(|(_, times)| **times > 1);
                let longest = repeated.map(|(part, _)| part.len()).max();
                let index = suffix_array::Text::new(&text);
                let mine = index.longest_repeat();
                assert_eq!(mine.len(), longest.unwrap_or(0), "{text}");
                assert!(mine.is_empty() || seen[mine] > 1);
            }
        }
    }

    /// Tvrdnja sa stranice: „š“ i „ž“ imaju isti prvi bajt, pa se dva teksta
    /// slažu do sredine slova. Odgovor je ipak ceo broj slova.
    #[test]
    fn letters_share_a_byte() {
        assert_eq!("š".as_bytes()[0], "ž".as_bytes()[0]);
        assert_eq!("č".as_bytes()[0], "ć".as_bytes()[0]);
        let index = suffix_array::Text::new("mač mać");
        assert_eq!(index.longest_repeat(), "ma");
        // Mesto je u bajtovima: „š“ ima dva, pa je „uma“ na bajtu 2.
        assert_eq!(index.find_all("ma"), [0, 5]);
        assert_eq!(suffix_array::Text::new("šuma").find_all("uma"), [2]);
        // Redosled je po bajtovima, a ne po azbuci: č je iza z.
        assert!("č" > "z");
    }

    /// Dugačak tekst od istog slova: najgori slučaj za obično sortiranje, a
    /// udvostručavanje prođe isto kao i svaki drugi.
    #[test]
    fn one_letter_text() {
        let text = "a".repeat(20_000);
        let index = suffix_array::Text::new(&text);
        assert_eq!(index.longest_repeat().len(), 19_999);
        assert_eq!(index.find_all(&"a".repeat(19_998)), [0, 1, 2]);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: Search>() {
            let index = S::make("banana i ananas");
            assert_eq!(index.places("ana"), [1, 3, 9, 11]);
            assert_eq!(index.places("nan"), [2, 10]);
            assert!(index.places("nas ").is_empty());
            assert_eq!(index.places("a"), [1, 3, 5, 9, 11, 13]);
        }
        run::<scan::Text>();
        run::<trigrams::Text>();
        run::<sorted::Text>();
        run::<suffix_array::Text>();
        let index = suffix_array::Text::new("banana i ananas");
        assert_eq!(index.longest_repeat(), "anana");
    }
}
