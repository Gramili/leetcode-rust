// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "last_place": "use std::collections::HashMap;\n\npub fn word_pattern(pattern: String, s: String) -> bool {\n    let words: Vec<&str> = s.split(' ').collect();\n    // Bez ovoga bi `zip` ćutke odbacio višak sa duže strane.\n    if words.len() != pattern.len() {\n        return false;\n    }\n\n    let mut letter_at = HashMap::new();\n    let mut word_at = HashMap::new();\n    for (i, (letter, word)) in pattern.bytes().zip(words).enumerate() {\n        // `insert` upiše novo mesto, a vrati staro: `None` za novi ključ.\n        let before = letter_at.insert(letter, i);\n        // Oba nova, ili oba poslednji put na istom mestu.\n        if before != word_at.insert(word, i) {\n            return false;\n        }\n    }\n    true\n}\n",
  "letter_table": "pub fn word_pattern(pattern: String, s: String) -> bool {\n    // Za svako slovo azbuke: reč koju znači, ako je već viđeno.\n    let mut meaning: [Option<&str>; 26] = [None; 26];\n    let mut words = s.split(' ');\n\n    for letter in pattern.bytes() {\n        // Reči je ponestalo pre slova.\n        let Some(word) = words.next() else {\n            return false;\n        };\n        let place = usize::from(letter - b'a');\n        match meaning[place] {\n            // Poznato slovo: mora da znači istu reč kao ranije.\n            Some(known) if known == word => {}\n            Some(_) => return false,\n            None => {\n                // Novo slovo: nijedno drugo ne sme već da znači ovu reč.\n                if meaning.contains(&Some(word)) {\n                    return false;\n                }\n                meaning[place] = Some(word);\n            }\n        }\n    }\n    // Ni reč ne sme da ostane bez svog slova.\n    words.next().is_none()\n}\n",
  "two_maps": "use std::collections::HashMap;\n\npub fn word_pattern(pattern: String, s: String) -> bool {\n    let words: Vec<&str> = s.split(' ').collect();\n    // Bez ovoga bi `zip` ćutke odbacio višak sa duže strane.\n    if words.len() != pattern.len() {\n        return false;\n    }\n\n    let mut word_of = HashMap::new();\n    let mut letter_of = HashMap::new();\n    for (letter, word) in pattern.bytes().zip(words) {\n        // Ako para još nema, upiše se ovaj. U oba slučaja se vrati ono\n        // što u mapi stoji, i to mora da bude današnji par.\n        if *word_of.entry(letter).or_insert(word) != word {\n            return false; // slovo već znači nešto drugo\n        }\n        if *letter_of.entry(word).or_insert(letter) != letter {\n            return false; // reč već pripada drugom slovu\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "letters": [
   {
    "n": 3,
    "two_maps": 369.8,
    "last_place": 385.2,
    "letter_table": 165
   },
   {
    "n": 10,
    "two_maps": 1719.7,
    "last_place": 1793.5,
    "letter_table": 664.8
   },
   {
    "n": 26,
    "two_maps": 4141.2,
    "last_place": 4247.4,
    "letter_table": 1963
   },
   {
    "n": 30,
    "two_maps": 4601.8,
    "last_place": 4586.6,
    "letter_table": 2217
   },
   {
    "n": 100,
    "two_maps": 10590.2,
    "last_place": 10602,
    "letter_table": 4805.5
   },
   {
    "n": 300,
    "two_maps": 26238.1,
    "last_place": 26548.2,
    "letter_table": 9630.2
   }
  ],
  "few": [
   {
    "n": 3,
    "two_maps": 371.3,
    "last_place": 385.1,
    "letter_table": 143.9
   },
   {
    "n": 10,
    "two_maps": 1077.5,
    "last_place": 1317.4,
    "letter_table": 349.8
   },
   {
    "n": 26,
    "two_maps": 2398.5,
    "last_place": 2711,
    "letter_table": 740.7
   },
   {
    "n": 30,
    "two_maps": 2666.7,
    "last_place": 2990.1,
    "letter_table": 839.3
   },
   {
    "n": 100,
    "two_maps": 8125.9,
    "last_place": 8515.3,
    "letter_table": 2678.8
   },
   {
    "n": 300,
    "two_maps": 23050.2,
    "last_place": 23283.5,
    "letter_table": 7086.8
   }
  ],
  "alike": [
   {
    "n": 3,
    "two_maps": 354.6,
    "last_place": 364.5,
    "letter_table": 175.4
   },
   {
    "n": 10,
    "two_maps": 1632,
    "last_place": 1633.4,
    "letter_table": 890.5
   },
   {
    "n": 26,
    "two_maps": 3812.7,
    "last_place": 3841.7,
    "letter_table": 3049.1
   },
   {
    "n": 30,
    "two_maps": 4120.2,
    "last_place": 4117.5,
    "letter_table": 3132.5
   },
   {
    "n": 100,
    "two_maps": 9021.1,
    "last_place": 9353.6,
    "letter_table": 4592.9
   },
   {
    "n": 300,
    "two_maps": 22926.1,
    "last_place": 23874.5,
    "letter_table": 8621.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bijection",
     "bijekcija.html"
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
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
