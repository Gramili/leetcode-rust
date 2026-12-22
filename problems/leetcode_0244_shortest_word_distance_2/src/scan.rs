//! Prolaz za svaki upit: spisak se čuva ceo i čita iz početka.

pub struct WordDistance {
    words: Vec<String>,
}

impl WordDistance {
    pub fn new(words_dict: Vec<String>) -> Self {
        // nikakva priprema: sav posao ostaje za upite
        WordDistance { words: words_dict }
    }

    pub fn shortest(&self, word1: String, word2: String) -> i32 {
        // isto kao u zadatku 243: poslednje mesto svake reči
        let (mut last1, mut last2) = (None, None);
        let mut best = usize::MAX;
        for (i, word) in self.words.iter().enumerate() {
            if *word == word1 {
                last1 = Some(i);
            } else if *word == word2 {
                last2 = Some(i);
            } else {
                continue;
            }
            if let (Some(a), Some(b)) = (last1, last2) {
                best = best.min(a.abs_diff(b));
            }
        }
        best as i32
    }
}
