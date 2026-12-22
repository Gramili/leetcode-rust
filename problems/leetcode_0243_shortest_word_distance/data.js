// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svako mesto prve reči ceo spisak se pretraži ispočetka.\npub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    let mut best = usize::MAX;\n    for (i, first) in words_dict.iter().enumerate() {\n        if *first != word1 {\n            continue;\n        }\n        for (j, second) in words_dict.iter().enumerate() {\n            if *second == word2 {\n                // druga reč sme da stoji i levo i desno od prve\n                best = best.min(i.abs_diff(j));\n            }\n        }\n    }\n    best as i32\n}\n",
  "one_pass": "/// Kad naiđe jedna reč, najbliža druga sa leve strane je ona poslednja.\npub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    // None: ta reč još nije viđena, pa nema ni rastojanja\n    let (mut last1, mut last2) = (None, None);\n    let mut best = usize::MAX;\n    for (i, word) in words_dict.iter().enumerate() {\n        if *word == word1 {\n            last1 = Some(i);\n        } else if *word == word2 {\n            last2 = Some(i);\n        } else {\n            // ostale reči ne menjaju ništa\n            continue;\n        }\n        if let (Some(a), Some(b)) = (last1, last2) {\n            // jedno od ta dva mesta je i, a drugo je levo od njega\n            best = best.min(a.abs_diff(b));\n        }\n    }\n    best as i32\n}\n",
  "two_lists": "/// Mesta su uređena sama od sebe, jer se spisak čita redom.\npub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    let places = |wanted: &str| -> Vec<usize> {\n        let all = words_dict.iter().enumerate();\n        all.filter(|(_, word)| *word == wanted)\n            .map(|(place, _)| place)\n            .collect()\n    };\n    let (a, b) = (places(&word1), places(&word2));\n\n    let (mut i, mut j) = (0, 0);\n    let mut best = usize::MAX;\n    while i < a.len() && j < b.len() {\n        best = best.min(a[i].abs_diff(b[j]));\n        // manje mesto je sa ovim već dalo svoje najbolje rastojanje\n        if a[i] < b[j] {\n            i += 1;\n        } else {\n            j += 1;\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "rare": [
   {
    "n": 10,
    "brute_force": 134.9,
    "two_lists": 181.1,
    "one_pass": 124.1,
    "early_exit": 110.5
   },
   {
    "n": 100,
    "brute_force": 817.8,
    "two_lists": 823.2,
    "one_pass": 729,
    "early_exit": 669.1
   },
   {
    "n": 1000,
    "brute_force": 8113.9,
    "two_lists": 7864.3,
    "one_pass": 7194.6,
    "early_exit": 7023.4
   },
   {
    "n": 3000,
    "brute_force": 24574.8,
    "two_lists": 23595.5,
    "one_pass": 21869.7,
    "early_exit": 20876.8
   },
   {
    "n": 10000,
    "brute_force": 86985.1,
    "two_lists": 82625.4,
    "one_pass": 75682.6,
    "early_exit": 72348.7
   },
   {
    "n": 30000,
    "brute_force": 265185.9,
    "two_lists": 249014.9,
    "one_pass": 231775.7,
    "early_exit": 220817.1
   }
  ],
  "common": [
   {
    "n": 10,
    "brute_force": 169.5,
    "two_lists": 203.5,
    "one_pass": 135.9,
    "early_exit": 114.4
   },
   {
    "n": 100,
    "brute_force": 2007.9,
    "two_lists": 1087.7,
    "one_pass": 899.2,
    "early_exit": 748.4
   },
   {
    "n": 1000,
    "brute_force": 83351.5,
    "two_lists": 10290.1,
    "one_pass": 9057,
    "early_exit": 5024.9
   },
   {
    "n": 3000,
    "brute_force": 782603,
    "two_lists": 31126.7,
    "one_pass": 26784,
    "early_exit": 13463.5
   },
   {
    "n": 10000,
    "brute_force": 13890027.7,
    "two_lists": 105403.9,
    "one_pass": 93301.2,
    "early_exit": 43383.9
   },
   {
    "n": 30000,
    "brute_force": 143813114,
    "two_lists": 321603.4,
    "one_pass": 279116.5,
    "early_exit": 130684
   }
  ],
  "halves": [
   {
    "n": 10,
    "brute_force": 197.8,
    "two_lists": 216.1,
    "one_pass": 90.7,
    "early_exit": 60
   },
   {
    "n": 100,
    "brute_force": 12670,
    "two_lists": 1194.8,
    "one_pass": 719.5,
    "early_exit": 487.6
   },
   {
    "n": 1000,
    "brute_force": 1133058.7,
    "two_lists": 10837,
    "one_pass": 8404.2,
    "early_exit": 4931.7
   },
   {
    "n": 3000,
    "brute_force": 10021117.6,
    "two_lists": 32237.9,
    "one_pass": 24695.7,
    "early_exit": 17748.3
   },
   {
    "n": 10000,
    "brute_force": 119848068,
    "two_lists": 110744.3,
    "one_pass": 85361.3,
    "early_exit": 59662
   },
   {
    "n": 30000,
    "brute_force": null,
    "two_lists": 329439.1,
    "one_pass": 262939.7,
    "early_exit": 188439.9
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
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
    ]
   ]
  ]
 ]
};
