//! Sve podele: iseci tekst na sve načine, pa svaku podelu proveri.
//! Vreme O(n · 2ⁿ), dodatna memorija O(m), za tekst dužine n i obrazac dužine m.

pub fn word_pattern_match(pattern: String, s: String) -> bool {
    /// Zadatak 290: da li ovi delovi prate obrazac.
    fn follows(pattern: &[u8], words: &[&str]) -> bool {
        let mut meaning = [None; 26];
        pattern.iter().zip(words).all(|(&letter, &word)| {
            let place = usize::from(letter - b'a');
            if meaning[place].is_none() && !meaning.contains(&Some(word)) {
                meaning[place] = Some(word);
            }
            // Zauzeta reč ostavi slovo bez značenja, pa i to daje ne.
            meaning[place] == Some(word)
        })
    }

    fn cut<'a>(pattern: &[u8], s: &'a str, cuts: &mut Vec<&'a str>) -> bool {
        let missing = pattern.len() - cuts.len();
        if missing == 0 {
            // Delova ima dovoljno; tekst mora ceo da bude potrošen.
            return s.is_empty() && follows(pattern, cuts);
        }
        for end in 1..=s.len() {
            cuts.push(&s[..end]);
            if cut(pattern, &s[end..], cuts) {
                return true;
            }
            cuts.pop();
        }
        false
    }

    cut(pattern.as_bytes(), &s, &mut Vec::new())
}
