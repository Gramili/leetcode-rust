//! Tabela sa mestom za svaku moguću skraćenicu, bez heša i bez teksta.
//! Upit O(L), pravljenje O(n · L), dodatna memorija O(1).

pub struct ValidWordAbbr {
    words: Vec<String>,
    /// Za svaku skraćenicu: redni broj njene reči, ili oznaka.
    owner: Vec<u32>,
}

impl ValidWordAbbr {
    const FREE: u32 = u32::MAX;
    const SHARED: u32 = u32::MAX - 1;
    /// Prvo slovo, poslednje slovo i dužina od 0 do 20.
    const PLACES: usize = 26 * 26 * 21;

    pub fn new(dictionary: Vec<String>) -> Self {
        let mut owner = vec![Self::FREE; Self::PLACES];
        for (i, word) in dictionary.iter().enumerate() {
            let slot = &mut owner[Self::place(word)];
            *slot = match *slot {
                Self::FREE => i as u32,
                Self::SHARED => Self::SHARED,
                // Ponovljena reč ne smeta samoj sebi.
                known if dictionary[known as usize] == *word => known,
                _ => Self::SHARED,
            };
        }
        // Rečnik ostaje takav kakav je stigao, pa se reči ne kopiraju.
        ValidWordAbbr {
            words: dictionary,
            owner,
        }
    }

    pub fn is_unique(&self, word: String) -> bool {
        match self.owner[Self::place(&word)] {
            Self::FREE => true,
            Self::SHARED => false,
            known => self.words[known as usize] == word,
        }
    }

    /// Skraćenica kao broj: ista za reči sa istim krajevima i dužinom.
    fn place(word: &str) -> usize {
        let (letters, n) = (word.as_bytes(), word.len());
        let first = usize::from(letters[0] - b'a');
        let last = usize::from(letters[n - 1] - b'a');
        (first * 26 + last) * 21 + n
    }
}
