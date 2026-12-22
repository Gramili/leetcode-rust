// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "rotated_copy": "/// Pravi ceo okrenut broj i pita da li je isti kao početni.\npub fn is_strobogrammatic(num: String) -> bool {\n    let mut turned = String::with_capacity(num.len());\n    // naopačke se čita od poslednje cifre ka prvoj\n    for digit in num.chars().rev() {\n        // i svaka cifra se usput okrene\n        turned.push(match digit {\n            '0' | '1' | '8' => digit,\n            '6' => '9',\n            '9' => '6',\n            // 2, 3, 4, 5 i 7 naopačke nisu cifre\n            _ => return false,\n        });\n    }\n    turned == num\n}\n",
  "two_ends": "/// Proverava parove spolja ka sredini, bez kopije.\npub fn is_strobogrammatic(num: String) -> bool {\n    // na mestu cifre stoji kako se vidi naopačke; tačka znači da se ne vidi\n    // kao cifra, pa nikad neće biti jednaka drugom kraju\n    const TURNED: &[u8; 10] = b\"01....9.86\";\n\n    let digits = num.as_bytes();\n    let n = digits.len();\n    // polovina se zaokružuje naviše: srednja cifra je par sama sa sobom\n    for left in 0..n.div_ceil(2) {\n        let turned = TURNED[usize::from(digits[left] - b'0')];\n        if turned != digits[n - 1 - left] {\n            return false;\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "yes": [
   {
    "n": 1,
    "rotated_copy": 44.9,
    "two_ends": 23.7,
    "match_pairs": 31.5,
    "every_pair": 30.9
   },
   {
    "n": 2,
    "rotated_copy": 41.4,
    "two_ends": 23,
    "match_pairs": 32.3,
    "every_pair": 34.6
   },
   {
    "n": 5,
    "rotated_copy": 48.8,
    "two_ends": 26.5,
    "match_pairs": 48.8,
    "every_pair": 58.5
   },
   {
    "n": 10,
    "rotated_copy": 56.7,
    "two_ends": 29.2,
    "match_pairs": 67.9,
    "every_pair": 105.4
   },
   {
    "n": 20,
    "rotated_copy": 76.7,
    "two_ends": 36.3,
    "match_pairs": 116.9,
    "every_pair": 189.2
   },
   {
    "n": 50,
    "rotated_copy": 133.6,
    "two_ends": 56.3,
    "match_pairs": 247.4,
    "every_pair": 434.7
   }
  ],
  "any": [
   {
    "n": 1,
    "rotated_copy": 41.9,
    "two_ends": 27.2,
    "match_pairs": 29.1,
    "every_pair": 28.4
   },
   {
    "n": 2,
    "rotated_copy": 43.8,
    "two_ends": 23,
    "match_pairs": 28.8,
    "every_pair": 28.7
   },
   {
    "n": 5,
    "rotated_copy": 45.7,
    "two_ends": 23,
    "match_pairs": 29.2,
    "every_pair": 28.7
   },
   {
    "n": 10,
    "rotated_copy": 46,
    "two_ends": 23.3,
    "match_pairs": 29.3,
    "every_pair": 28.7
   },
   {
    "n": 20,
    "rotated_copy": 46.4,
    "two_ends": 22.9,
    "match_pairs": 29.1,
    "every_pair": 28.3
   },
   {
    "n": 50,
    "rotated_copy": 45.6,
    "two_ends": 23.5,
    "match_pairs": 29.6,
    "every_pair": 28.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Simulation",
     "simulacija.html"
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
     "match",
     "match.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
