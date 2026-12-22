// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "groups": "use std::collections::{HashMap, HashSet};\n\npub struct ValidWordAbbr {\n    groups: HashMap<String, HashSet<String>>,\n}\n\nimpl ValidWordAbbr {\n    pub fn new(dictionary: Vec<String>) -> Self {\n        let mut groups: HashMap<String, HashSet<String>> = HashMap::new();\n        for word in dictionary {\n            // Skup, a ne spisak: ponovljena reč ne sme da se broji dvaput.\n            groups.entry(Self::short(&word)).or_default().insert(word);\n        }\n        ValidWordAbbr { groups }\n    }\n\n    pub fn is_unique(&self, word: String) -> bool {\n        match self.groups.get(&Self::short(&word)) {\n            // Niko u rečniku nema ovu skraćenicu.\n            None => true,\n            // Ima je samo jedna reč, i to baš ova.\n            Some(group) => group.len() == 1 && group.contains(&word),\n        }\n    }\n\n    /// Prvo slovo, broj izostavljenih, poslednje slovo.\n    fn short(word: &str) -> String {\n        let n = word.len();\n        if n <= 2 {\n            return word.to_string(); // nema šta da se izostavi\n        }\n        format!(\"{}{}{}\", &word[..1], n - 2, &word[n - 1..])\n    }\n}\n",
  "one_word": "use std::collections::HashMap;\n\npub struct ValidWordAbbr {\n    /// `Some(reč)`: samo ona ima tu skraćenicu. `None`: ima ih više.\n    owner: HashMap<String, Option<String>>,\n}\n\nimpl ValidWordAbbr {\n    pub fn new(dictionary: Vec<String>) -> Self {\n        let mut owner: HashMap<String, Option<String>> = HashMap::new();\n        for word in dictionary {\n            let short = Self::short(&word);\n            match owner.get_mut(&short) {\n                // Skraćenica je već nečija. Ako je tuđa, postaje sporna.\n                Some(known) => {\n                    if known.as_ref() != Some(&word) {\n                        *known = None;\n                    }\n                }\n                None => {\n                    owner.insert(short, Some(word));\n                }\n            }\n        }\n        ValidWordAbbr { owner }\n    }\n\n    pub fn is_unique(&self, word: String) -> bool {\n        match self.owner.get(&Self::short(&word)) {\n            None => true,                // slobodna\n            Some(None) => false,         // sporna: ima i drugu reč\n            Some(Some(w)) => *w == word, // zauzeta: sme samo vlasnik\n        }\n    }\n\n    /// Prvo slovo, broj izostavljenih, poslednje slovo.\n    fn short(word: &str) -> String {\n        let n = word.len();\n        if n <= 2 {\n            return word.to_string(); // nema šta da se izostavi\n        }\n        format!(\"{}{}{}\", &word[..1], n - 2, &word[n - 1..])\n    }\n}\n",
  "scan": "pub struct ValidWordAbbr {\n    words: Vec<String>,\n}\n\nimpl ValidWordAbbr {\n    pub fn new(dictionary: Vec<String>) -> Self {\n        // Nikakva priprema: rečnik se samo sačuva.\n        ValidWordAbbr { words: dictionary }\n    }\n\n    pub fn is_unique(&self, word: String) -> bool {\n        // Skraćenica se ne piše: iste su kad su isti dužina i oba kraja.\n        let same_abbreviation = |other: &str| {\n            let (a, b) = (word.as_bytes(), other.as_bytes());\n            a.len() == b.len() && a[0] == b[0] && a.last() == b.last()\n        };\n        // Smeta samo druga reč. Ista reč u rečniku ne smeta.\n        !(self.words.iter()).any(|w| same_abbreviation(w) && *w != word)\n    }\n}\n",
  "table": "pub struct ValidWordAbbr {\n    words: Vec<String>,\n    /// Za svaku skraćenicu: redni broj njene reči, ili oznaka.\n    owner: Vec<u32>,\n}\n\nimpl ValidWordAbbr {\n    const FREE: u32 = u32::MAX;\n    const SHARED: u32 = u32::MAX - 1;\n    /// Prvo slovo, poslednje slovo i dužina od 0 do 20.\n    const PLACES: usize = 26 * 26 * 21;\n\n    pub fn new(dictionary: Vec<String>) -> Self {\n        let mut owner = vec![Self::FREE; Self::PLACES];\n        for (i, word) in dictionary.iter().enumerate() {\n            let slot = &mut owner[Self::place(word)];\n            *slot = match *slot {\n                Self::FREE => i as u32,\n                Self::SHARED => Self::SHARED,\n                // Ponovljena reč ne smeta samoj sebi.\n                known if dictionary[known as usize] == *word => known,\n                _ => Self::SHARED,\n            };\n        }\n        // Rečnik ostaje takav kakav je stigao, pa se reči ne kopiraju.\n        ValidWordAbbr {\n            words: dictionary,\n            owner,\n        }\n    }\n\n    pub fn is_unique(&self, word: String) -> bool {\n        match self.owner[Self::place(&word)] {\n            Self::FREE => true,\n            Self::SHARED => false,\n            known => self.words[known as usize] == word,\n        }\n    }\n\n    /// Skraćenica kao broj: ista za reči sa istim krajevima i dužinom.\n    fn place(word: &str) -> usize {\n        let (letters, n) = (word.as_bytes(), word.len());\n        let first = usize::from(letters[0] - b'a');\n        let last = usize::from(letters[n - 1] - b'a');\n        (first * 26 + last) * 21 + n\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "scan": 29.2,
    "groups": 120.1,
    "one_word": 118.7,
    "table": 21.2
   },
   {
    "n": 100,
    "scan": 101.6,
    "groups": 122.5,
    "one_word": 121.4,
    "table": 21.5
   },
   {
    "n": 1000,
    "scan": 865.2,
    "groups": 128.7,
    "one_word": 119.3,
    "table": 25
   },
   {
    "n": 3000,
    "scan": 2600.3,
    "groups": 123.9,
    "one_word": 117.1,
    "table": 21.1
   },
   {
    "n": 10000,
    "scan": 7887.3,
    "groups": 146.9,
    "one_word": 135.7,
    "table": 27
   },
   {
    "n": 30000,
    "scan": 16149.3,
    "groups": 164.5,
    "one_word": 147.3,
    "table": 32.6
   }
  ],
  "known": [
   {
    "n": 10,
    "scan": 40.4,
    "groups": 169.1,
    "one_word": 120,
    "table": 29.6
   },
   {
    "n": 100,
    "scan": 112.4,
    "groups": 165.1,
    "one_word": 127.5,
    "table": 29.1
   },
   {
    "n": 1000,
    "scan": 890.4,
    "groups": 176.8,
    "one_word": 133.2,
    "table": 33
   },
   {
    "n": 3000,
    "scan": 2585.5,
    "groups": 176.1,
    "one_word": 133.5,
    "table": 27.5
   },
   {
    "n": 10000,
    "scan": 8109.7,
    "groups": 160.4,
    "one_word": 139.9,
    "table": 27.7
   },
   {
    "n": 30000,
    "scan": 15264.8,
    "groups": 159.8,
    "one_word": 143.9,
    "table": 28.7
   }
  ],
  "free": [
   {
    "n": 10,
    "scan": 26,
    "groups": 117.7,
    "one_word": 117.6,
    "table": 22.2
   },
   {
    "n": 100,
    "scan": 81.6,
    "groups": 118.6,
    "one_word": 123.6,
    "table": 22.2
   },
   {
    "n": 1000,
    "scan": 555.5,
    "groups": 117.7,
    "one_word": 117.3,
    "table": 22.4
   },
   {
    "n": 3000,
    "scan": 1634.5,
    "groups": 116.3,
    "one_word": 114.9,
    "table": 16.2
   },
   {
    "n": 10000,
    "scan": 5506.5,
    "groups": 121,
    "one_word": 121.2,
    "table": 18.5
   },
   {
    "n": 30000,
    "scan": 21619,
    "groups": 129.7,
    "one_word": 124.8,
    "table": 24.8
   }
  ],
  "build": [
   {
    "n": 10,
    "scan": 124.7,
    "groups": 2976.1,
    "one_word": 1845.1,
    "table": 1924.4
   },
   {
    "n": 100,
    "scan": 1068.2,
    "groups": 31511.9,
    "one_word": 22548.9,
    "table": 3750.3
   },
   {
    "n": 1000,
    "scan": 10454.7,
    "groups": 335569.8,
    "one_word": 240872,
    "table": 23357.3
   },
   {
    "n": 3000,
    "scan": 50468.3,
    "groups": 989089.3,
    "one_word": 663850.9,
    "table": 70071.9
   },
   {
    "n": 10000,
    "scan": 168809.7,
    "groups": 3124825.8,
    "one_word": 2042757.8,
    "table": 264522.7
   },
   {
    "n": 30000,
    "scan": 506813.5,
    "groups": 8995188,
    "one_word": 5591883.5,
    "table": 873776.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "or_default",
     "or-default.html"
    ]
   ]
  ]
 ]
};
