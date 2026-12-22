//! Mapa od skraćenice ka jedinoj reči, ili oznaci da ih je više.
//! Upit O(L), pravljenje O(n · L), dodatna memorija O(n · L).

use std::collections::HashMap;

pub struct ValidWordAbbr {
    /// `Some(reč)`: samo ona ima tu skraćenicu. `None`: ima ih više.
    owner: HashMap<String, Option<String>>,
}

impl ValidWordAbbr {
    pub fn new(dictionary: Vec<String>) -> Self {
        let mut owner: HashMap<String, Option<String>> = HashMap::new();
        for word in dictionary {
            let short = Self::short(&word);
            match owner.get_mut(&short) {
                // Skraćenica je već nečija. Ako je tuđa, postaje sporna.
                Some(known) => {
                    if known.as_ref() != Some(&word) {
                        *known = None;
                    }
                }
                None => {
                    owner.insert(short, Some(word));
                }
            }
        }
        ValidWordAbbr { owner }
    }

    pub fn is_unique(&self, word: String) -> bool {
        match self.owner.get(&Self::short(&word)) {
            None => true,                // slobodna
            Some(None) => false,         // sporna: ima i drugu reč
            Some(Some(w)) => *w == word, // zauzeta: sme samo vlasnik
        }
    }

    /// Prvo slovo, broj izostavljenih, poslednje slovo.
    fn short(word: &str) -> String {
        let n = word.len();
        if n <= 2 {
            return word.to_string(); // nema šta da se izostavi
        }
        format!("{}{}{}", &word[..1], n - 2, &word[n - 1..])
    }
}
