//! Mapa od skraćenice ka svim rečima koje je imaju.
//! Upit O(L), pravljenje O(n · L), dodatna memorija O(n · L).

use std::collections::{HashMap, HashSet};

pub struct ValidWordAbbr {
    groups: HashMap<String, HashSet<String>>,
}

impl ValidWordAbbr {
    pub fn new(dictionary: Vec<String>) -> Self {
        let mut groups: HashMap<String, HashSet<String>> = HashMap::new();
        for word in dictionary {
            // Skup, a ne spisak: ponovljena reč ne sme da se broji dvaput.
            groups.entry(Self::short(&word)).or_default().insert(word);
        }
        ValidWordAbbr { groups }
    }

    pub fn is_unique(&self, word: String) -> bool {
        match self.groups.get(&Self::short(&word)) {
            // Niko u rečniku nema ovu skraćenicu.
            None => true,
            // Ima je samo jedna reč, i to baš ova.
            Some(group) => group.len() == 1 && group.contains(&word),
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
