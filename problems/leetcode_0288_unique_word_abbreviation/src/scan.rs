//! Prolaz za svaki upit: ceo rečnik, reč po reč.
//! Upit O(n · L), pravljenje O(1), dodatna memorija O(1).

pub struct ValidWordAbbr {
    words: Vec<String>,
}

impl ValidWordAbbr {
    pub fn new(dictionary: Vec<String>) -> Self {
        // Nikakva priprema: rečnik se samo sačuva.
        ValidWordAbbr { words: dictionary }
    }

    pub fn is_unique(&self, word: String) -> bool {
        // Skraćenica se ne piše: iste su kad su isti dužina i oba kraja.
        let same_abbreviation = |other: &str| {
            let (a, b) = (word.as_bytes(), other.as_bytes());
            a.len() == b.len() && a[0] == b[0] && a.last() == b.last()
        };
        // Smeta samo druga reč. Ista reč u rečniku ne smeta.
        !(self.words.iter()).any(|w| same_abbreviation(w) && *w != word)
    }
}
