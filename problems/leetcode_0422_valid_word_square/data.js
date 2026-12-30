// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "columns": "/// Kolona je `String` kome svaki red doda najviše jedno slovo.\npub fn valid_word_square(words: Vec<String>) -> bool {\n    // Kolona ima koliko i najduža reč, a ne koliko ima reči.\n    let longest = words.iter().map(String::len).max().unwrap_or(0);\n    let mut columns = vec![String::new(); longest];\n    for word in &words {\n        // Kratka reč ne stigne do poslednjih kolona, i ne doda im ništa.\n        for (column, letter) in columns.iter_mut().zip(word.chars()) {\n            column.push(letter);\n        }\n    }\n    // Poredi se i broj reči, i dužina svake, i svako slovo.\n    columns == words\n}\n",
  "every_letter": "/// Bez dodatne memorije. Mesto preko puta mora da postoji i da ima isto.\npub fn valid_word_square(words: Vec<String>) -> bool {\n    words.iter().enumerate().all(|(i, word)| {\n        word.bytes().enumerate().all(|(j, letter)| {\n            // Reda j možda nema, a možda je kraći od i + 1 slova.\n            let mirror = words.get(j).and_then(|row| row.as_bytes().get(i));\n            mirror == Some(&letter)\n        })\n    })\n}\n",
  "one_per_pair": "/// Kad je slova sa obe strane jednako, dovoljno je proveriti jednu stranu.\npub fn valid_word_square(words: Vec<String>) -> bool {\n    let (mut above, mut below) = (0, 0);\n    for (i, word) in words.iter().enumerate() {\n        // Red i ima i mesta levo od dijagonale, i jedno na njoj.\n        below += word.len().min(i);\n        above += word.len().max(i + 1) - (i + 1);\n    }\n    // Nijedno slovo još nije pročitano, a loš oblik je već otpao.\n    if above != below {\n        return false;\n    }\n    words.iter().enumerate().all(|(i, word)| {\n        // Samo desno od dijagonale: svoj par svako slovo ima ispod nje.\n        let mut right = word.bytes().enumerate().skip(i + 1);\n        right.all(|(j, letter)| {\n            let mirror = words.get(j).and_then(|row| row.as_bytes().get(i));\n            mirror == Some(&letter)\n        })\n    })\n}\n"
 },
 "bench": {
  "full": [
   {
    "n": 4,
    "columns": 308,
    "every_letter": 98.6,
    "one_per_pair": 88.9
   },
   {
    "n": 10,
    "columns": 1244.7,
    "every_letter": 325.5,
    "one_per_pair": 234.3
   },
   {
    "n": 100,
    "columns": 62689.2,
    "every_letter": 16301.2,
    "one_per_pair": 9000.5
   },
   {
    "n": 500,
    "columns": 1649639.7,
    "every_letter": 367010.5,
    "one_per_pair": 183895.8
   }
  ],
  "stairs": [
   {
    "n": 4,
    "columns": 305,
    "every_letter": 89.8,
    "one_per_pair": 86.1
   },
   {
    "n": 10,
    "columns": 920.2,
    "every_letter": 249.2,
    "one_per_pair": 211.5
   },
   {
    "n": 100,
    "columns": 38717,
    "every_letter": 11059.1,
    "one_per_pair": 5996.5
   },
   {
    "n": 500,
    "columns": 692104.3,
    "every_letter": 184041.6,
    "one_per_pair": 96145.2
   }
  ],
  "shape": [
   {
    "n": 4,
    "columns": 301,
    "every_letter": 89.9,
    "one_per_pair": 75.3
   },
   {
    "n": 10,
    "columns": 1268.7,
    "every_letter": 309.6,
    "one_per_pair": 165
   },
   {
    "n": 100,
    "columns": 60387.1,
    "every_letter": 16161.8,
    "one_per_pair": 1968.8
   },
   {
    "n": 500,
    "columns": 1719780,
    "every_letter": 358151.6,
    "one_per_pair": 11744.6
   }
  ],
  "random": [
   {
    "n": 4,
    "columns": 307.5,
    "every_letter": 72.7,
    "one_per_pair": 78.6
   },
   {
    "n": 10,
    "columns": 1246.4,
    "every_letter": 153.7,
    "one_per_pair": 167.6
   },
   {
    "n": 100,
    "columns": 59450.5,
    "every_letter": 1819.9,
    "one_per_pair": 1952.1
   },
   {
    "n": 500,
    "columns": 1625242.7,
    "every_letter": 11389.1,
    "one_per_pair": 11974.2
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Matrix transpose",
     "transponovanje.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
