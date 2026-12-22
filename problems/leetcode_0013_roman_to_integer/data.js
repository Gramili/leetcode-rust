// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_the_right": "pub fn roman_to_int(s: String) -> i32 {\n    // Vrednost za svaki ASCII znak, sa kodom znaka kao indeksom. Ceo blok\n    // se izračuna pri prevođenju, pa pozivi funkcije dobijaju gotov niz.\n    const VALUE: [i32; 128] = {\n        let mut value = [0; 128];\n        value[b'I' as usize] = 1;\n        value[b'V' as usize] = 5;\n        value[b'X' as usize] = 10;\n        value[b'L' as usize] = 50;\n        value[b'C' as usize] = 100;\n        value[b'D' as usize] = 500;\n        value[b'M' as usize] = 1000;\n        value\n    };\n\n    let mut total = 0;\n    // Vrednost slova desno od trenutnog. Desno od poslednjeg nema ničega.\n    let mut right = 0;\n\n    for byte in s.bytes().rev() {\n        let value = VALUE[usize::from(byte)];\n\n        // Manje slovo ispred većeg se oduzima: I u IV, X u XC.\n        total += if value < right { -value } else { value };\n        right = value;\n    }\n\n    total\n}\n",
  "greedy_prefix": "pub fn roman_to_int(s: String) -> i32 {\n    // Ista tabela kao kod pisanja rimskih brojeva, od najveće vrednosti.\n    const SYMBOLS: [(&str, i32); 13] = [\n        (\"M\", 1000),\n        (\"CM\", 900),\n        (\"D\", 500),\n        (\"CD\", 400),\n        (\"C\", 100),\n        (\"XC\", 90),\n        (\"L\", 50),\n        (\"XL\", 40),\n        (\"X\", 10),\n        (\"IX\", 9),\n        (\"V\", 5),\n        (\"IV\", 4),\n        (\"I\", 1),\n    ];\n\n    // Pogled na ono što još nije pročitano. Tekst se ne menja.\n    let mut rest = s.as_str();\n    let mut total = 0;\n\n    for (symbol, value) in SYMBOLS {\n        // Skini zapis sa početka dokle god je tu. Ispravan broj ide od\n        // većih ka manjim, pa se na ranije vrednosti ne treba vraćati.\n        while let Some(shorter) = rest.strip_prefix(symbol) {\n            total += value;\n            rest = shorter;\n        }\n    }\n\n    total\n}\n",
  "map_lookahead": "use std::collections::HashMap;\n\npub fn roman_to_int(s: String) -> i32 {\n    let value_of = HashMap::from([\n        (b'I', 1),\n        (b'V', 5),\n        (b'X', 10),\n        (b'L', 50),\n        (b'C', 100),\n        (b'D', 500),\n        (b'M', 1000),\n    ]);\n\n    let bytes = s.as_bytes();\n    let mut total = 0;\n\n    for (i, byte) in bytes.iter().enumerate() {\n        let value = value_of[byte];\n\n        // Iza poslednjeg slova nema ničega, i to se računa kao nula.\n        let next = bytes.get(i + 1).map_or(0, |b| value_of[b]);\n\n        // IV: slovo I stoji ispred većeg V, pa smanjuje zbir.\n        if value < next {\n            total -= value;\n        } else {\n            total += value;\n        }\n    }\n\n    total\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "greedy_prefix": 30.9,
    "map_lookahead": 225.1,
    "from_the_right": 23.5
   },
   {
    "n": 2,
    "greedy_prefix": 41.4,
    "map_lookahead": 255.7,
    "from_the_right": 25.2
   },
   {
    "n": 3,
    "greedy_prefix": 45.3,
    "map_lookahead": 291.9,
    "from_the_right": 28.7
   },
   {
    "n": 4,
    "greedy_prefix": 55.4,
    "map_lookahead": 318.7,
    "from_the_right": 30.9
   },
   {
    "n": 5,
    "greedy_prefix": 53.6,
    "map_lookahead": 345.5,
    "from_the_right": 31.2
   },
   {
    "n": 6,
    "greedy_prefix": 62.9,
    "map_lookahead": 378.7,
    "from_the_right": 34
   },
   {
    "n": 7,
    "greedy_prefix": 58.8,
    "map_lookahead": 412.9,
    "from_the_right": 32.5
   },
   {
    "n": 8,
    "greedy_prefix": 62.4,
    "map_lookahead": 440.9,
    "from_the_right": 34.3
   },
   {
    "n": 9,
    "greedy_prefix": 62.6,
    "map_lookahead": 463.8,
    "from_the_right": 36.3
   },
   {
    "n": 10,
    "greedy_prefix": 61.1,
    "map_lookahead": 502.5,
    "from_the_right": 38.1
   },
   {
    "n": 11,
    "greedy_prefix": 59.6,
    "map_lookahead": 545.7,
    "from_the_right": 39.7
   },
   {
    "n": 12,
    "greedy_prefix": 56.6,
    "map_lookahead": 574.4,
    "from_the_right": 40.4
   },
   {
    "n": 13,
    "greedy_prefix": 53.4,
    "map_lookahead": 603.8,
    "from_the_right": 41.9
   }
  ],
  "same": [
   {
    "n": 1,
    "greedy_prefix": 26.1,
    "map_lookahead": 224.4,
    "from_the_right": 24.7
   },
   {
    "n": 2,
    "greedy_prefix": 28.3,
    "map_lookahead": 255.3,
    "from_the_right": 26.1
   },
   {
    "n": 3,
    "greedy_prefix": 31.6,
    "map_lookahead": 284.8,
    "from_the_right": 28
   },
   {
    "n": 4,
    "greedy_prefix": 32.8,
    "map_lookahead": 315.6,
    "from_the_right": 29.8
   },
   {
    "n": 5,
    "greedy_prefix": 33.9,
    "map_lookahead": 344.6,
    "from_the_right": 31.5
   },
   {
    "n": 6,
    "greedy_prefix": 28.1,
    "map_lookahead": 372.5,
    "from_the_right": 31.9
   },
   {
    "n": 7,
    "greedy_prefix": 35.9,
    "map_lookahead": 405.4,
    "from_the_right": 32.5
   },
   {
    "n": 8,
    "greedy_prefix": 32.7,
    "map_lookahead": 435,
    "from_the_right": 35.2
   },
   {
    "n": 9,
    "greedy_prefix": 31.8,
    "map_lookahead": 465,
    "from_the_right": 35.4
   },
   {
    "n": 10,
    "greedy_prefix": 34.3,
    "map_lookahead": 491.8,
    "from_the_right": 36.5
   },
   {
    "n": 11,
    "greedy_prefix": 36.5,
    "map_lookahead": 522.7,
    "from_the_right": 39.5
   },
   {
    "n": 12,
    "greedy_prefix": 37.1,
    "map_lookahead": 552.7,
    "from_the_right": 40.5
   },
   {
    "n": 13,
    "greedy_prefix": 40.2,
    "map_lookahead": 582.7,
    "from_the_right": 41.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
    ],
    [
     "Roman numerals",
     "rimski-brojevi.html"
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
     "Greedy",
     "pohlepni-izbor.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
