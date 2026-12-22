// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cross_out": "/// `rest` su slova druge reči koja još nisu precrtana.\npub fn is_anagram(s: String, t: String) -> bool {\n    if s.len() != t.len() {\n        return false;\n    }\n    let mut rest = t.into_bytes();\n    for letter in s.bytes() {\n        match rest.iter().position(|&other| other == letter) {\n            // redosled ostatka nije bitan, pa rupu popuni poslednje slovo\n            Some(i) => rest.swap_remove(i),\n            None => return false,\n        };\n    }\n    // dužine su iste, pa je sve precrtano\n    true\n}\n",
  "hash_map": "use std::collections::HashMap;\n\n/// Prva reč puni brojače, druga ih prazni.\npub fn is_anagram(s: String, t: String) -> bool {\n    // dužina je u bajtovima; anagrami je imaju istu u svakom pismu\n    if s.len() != t.len() {\n        return false;\n    }\n    let mut spare: HashMap<char, u32> = HashMap::new();\n    for letter in s.chars() {\n        *spare.entry(letter).or_default() += 1;\n    }\n    for letter in t.chars() {\n        match spare.get_mut(&letter) {\n            Some(count) if *count > 0 => *count -= 1,\n            // takvog slova nema, ili ga više nema\n            _ => return false,\n        }\n    }\n    true\n}\n",
  "letter_counts": "/// Anagrami su tačno one reči čije su dve tabele iste.\npub fn is_anagram(s: String, t: String) -> bool {\n    if s.len() != t.len() {\n        return false;\n    }\n    let (mut in_s, mut in_t) = ([0_u32; 26], [0_u32; 26]);\n    for (a, b) in s.bytes().zip(t.bytes()) {\n        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25\n        in_s[usize::from(a - b'a')] += 1;\n        in_t[usize::from(b - b'a')] += 1;\n    }\n    // poredi svih 26 brojeva\n    in_s == in_t\n}\n",
  "sorting": "/// Uredi slova obe reči, pa ih uporedi.\npub fn is_anagram(s: String, t: String) -> bool {\n    if s.len() != t.len() {\n        return false;\n    }\n    // reči su predate funkciji, pa sme da ih menja u mestu\n    let (mut s, mut t) = (s.into_bytes(), t.into_bytes());\n    s.sort_unstable();\n    t.sort_unstable();\n    s == t\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "cross_out": 106.9,
    "sorting": 183.3,
    "hash_map": 602.1,
    "letter_counts": 48.7,
    "one_table": 68.7,
    "by_eight": 595
   },
   {
    "n": 100,
    "cross_out": 1419.2,
    "sorting": 1994.4,
    "hash_map": 3680.2,
    "letter_counts": 182.7,
    "one_table": 271.7,
    "by_eight": 667.7
   },
   {
    "n": 1000,
    "cross_out": 25158.7,
    "sorting": 18896.7,
    "hash_map": 29149.3,
    "letter_counts": 1590.8,
    "one_table": 2461.5,
    "by_eight": 1688.8
   },
   {
    "n": 10000,
    "cross_out": 405052.5,
    "sorting": 158364.3,
    "hash_map": 293535.5,
    "letter_counts": 15042.7,
    "one_table": 23483.2,
    "by_eight": 11114.6
   },
   {
    "n": 50000,
    "cross_out": 2487519.5,
    "sorting": 752118.8,
    "hash_map": 1412156.5,
    "letter_counts": 72681.3,
    "one_table": 115654.2,
    "by_eight": 52952.8
   }
  ],
  "blocks": [
   {
    "n": 10,
    "cross_out": 66.1,
    "sorting": 75.4,
    "hash_map": 365.7,
    "letter_counts": 65.5,
    "one_table": 74.6,
    "by_eight": 638
   },
   {
    "n": 100,
    "cross_out": 1736.6,
    "sorting": 607.9,
    "hash_map": 2877.9,
    "letter_counts": 211.4,
    "one_table": 350.5,
    "by_eight": 700.3
   },
   {
    "n": 1000,
    "cross_out": 136112.6,
    "sorting": 4822.1,
    "hash_map": 28090.9,
    "letter_counts": 1853,
    "one_table": 3444.7,
    "by_eight": 1875.5
   },
   {
    "n": 10000,
    "cross_out": 13459626,
    "sorting": 45481.4,
    "hash_map": 279382.8,
    "letter_counts": 18198.5,
    "one_table": 33295.9,
    "by_eight": 13284.1
   },
   {
    "n": 50000,
    "cross_out": 334757659.5,
    "sorting": 235852.3,
    "hash_map": 1414356,
    "letter_counts": 97999.9,
    "one_table": 174078.7,
    "by_eight": 71459.2
   }
  ],
  "early": [
   {
    "n": 10,
    "cross_out": 30.4,
    "sorting": 179.9,
    "hash_map": 398.5,
    "letter_counts": 45.6,
    "one_table": 38.3,
    "by_eight": 558
   },
   {
    "n": 100,
    "cross_out": 87,
    "sorting": 1789.6,
    "hash_map": 1953,
    "letter_counts": 181.3,
    "one_table": 119.6,
    "by_eight": 656.8
   },
   {
    "n": 1000,
    "cross_out": 593.2,
    "sorting": 14822.9,
    "hash_map": 15789.3,
    "letter_counts": 1505.3,
    "one_table": 895,
    "by_eight": 1667.3
   },
   {
    "n": 10000,
    "cross_out": 5496.2,
    "sorting": 128871.8,
    "hash_map": 153727.1,
    "letter_counts": 14519,
    "one_table": 8647.7,
    "by_eight": 11658.6
   },
   {
    "n": 50000,
    "cross_out": 32517.8,
    "sorting": 629343.8,
    "hash_map": 766226.2,
    "letter_counts": 76882.7,
    "one_table": 48048.4,
    "by_eight": 60855.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "entry",
     "entry.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
