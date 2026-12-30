// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recursion": "pub fn parse_ternary(expression: String) -> String {\n    /// Pročita jedan ceo izraz od mesta `at` i vrati njegovu vrednost.\n    fn value(bytes: &[u8], at: &mut usize) -> u8 {\n        let first = bytes[*at];\n        *at += 1;\n        // iza znaka je dvotačka ili kraj: to je bio ceo izraz\n        if bytes.get(*at) != Some(&b'?') {\n            return first;\n        }\n        // preko znaka pitanja, pa prva grana, pa preko dvotačke\n        *at += 1;\n        let yes = value(bytes, at);\n        *at += 1;\n        // druga grana mora da se pročita i kad se ne uzima, da bi\n        // pozivalac znao gde se ovaj izraz završio\n        let no = value(bytes, at);\n        if first == b'T' { yes } else { no }\n    }\n    char::from(value(expression.as_bytes(), &mut 0)).to_string()\n}\n",
  "right_to_left": "pub fn parse_ternary(expression: String) -> String {\n    // vrh je vrednost najbliža mestu na kom se čita\n    let mut ready: Vec<u8> = Vec::new();\n    let mut bytes = expression.bytes().rev();\n    while let Some(byte) = bytes.next() {\n        match byte {\n            // samo razdvaja; obe vrednosti oko nje su na steku\n            b':' => {}\n            b'?' => {\n                // levo od znaka pitanja je uvek baš jedan znak, uslov\n                let condition = bytes.next().unwrap();\n                // čitano je zdesna, pa je prva grana stigla poslednja\n                let yes = ready.pop().unwrap();\n                let no = ready.pop().unwrap();\n                ready.push(if condition == b'T' { yes } else { no });\n            }\n            value => ready.push(value),\n        }\n    }\n    char::from(ready[0]).to_string()\n}\n",
  "skip_branch": "pub fn parse_ternary(expression: String) -> String {\n    let bytes = expression.as_bytes();\n    // `at` uvek stoji na vrednosti ili uslovu; ti znakovi su na parnim\n    // mestima, a između njih su znaci pitanja i dvotačke\n    let mut at = 0;\n    while bytes.get(at + 1) == Some(&b'?') {\n        let holds = bytes[at] == b'T';\n        // u oba slučaja se prelazi na početak prve grane\n        at += 2;\n        if !holds {\n            // koliko dvotačaka još treba do kraja prve grane\n            let mut open = 1;\n            while open > 0 {\n                // znak pitanja otvara uslov, a dvotačka ga razrešava\n                open += if bytes[at + 1] == b'?' { 1 } else { -1 };\n                at += 2;\n            }\n        }\n    }\n    // iza vrednosti nije znak pitanja, pa je ona ceo odgovor\n    char::from(bytes[at]).to_string()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 5,
    "recursion": 53.8,
    "right_to_left": 81.9,
    "skip_branch": 51.8,
    "every_char": 53.7
   },
   {
    "n": 29,
    "recursion": 128.6,
    "right_to_left": 168.2,
    "skip_branch": 76.1,
    "every_char": 90.8
   },
   {
    "n": 101,
    "recursion": 385,
    "right_to_left": 429.8,
    "skip_branch": 113.7,
    "every_char": 195.5
   },
   {
    "n": 1001,
    "recursion": 3434.7,
    "right_to_left": 3623.2,
    "skip_branch": 384.6,
    "every_char": 1399.1
   },
   {
    "n": 10000,
    "recursion": 33805,
    "right_to_left": 35119.1,
    "skip_branch": 3293.2,
    "every_char": 14736.1
   }
  ],
  "first": [
   {
    "n": 5,
    "recursion": 53.7,
    "right_to_left": 82.1,
    "skip_branch": 52.1,
    "every_char": 53.9
   },
   {
    "n": 29,
    "recursion": 97.2,
    "right_to_left": 130.6,
    "skip_branch": 66.6,
    "every_char": 84.5
   },
   {
    "n": 101,
    "recursion": 326.7,
    "right_to_left": 370.1,
    "skip_branch": 115.5,
    "every_char": 236
   },
   {
    "n": 1001,
    "recursion": 3869.1,
    "right_to_left": 2508.7,
    "skip_branch": 581.6,
    "every_char": 2773.9
   },
   {
    "n": 10000,
    "recursion": 44789.6,
    "right_to_left": 20912.9,
    "skip_branch": 5271.8,
    "every_char": 27983.4
   }
  ],
  "second": [
   {
    "n": 5,
    "recursion": 53.8,
    "right_to_left": 82.2,
    "skip_branch": 52.3,
    "every_char": 54.1
   },
   {
    "n": 29,
    "recursion": 102.1,
    "right_to_left": 134.5,
    "skip_branch": 58.9,
    "every_char": 63.5
   },
   {
    "n": 101,
    "recursion": 267.5,
    "right_to_left": 294.6,
    "skip_branch": 62.4,
    "every_char": 64.9
   },
   {
    "n": 1001,
    "recursion": 2041.8,
    "right_to_left": 2227.8,
    "skip_branch": 93.9,
    "every_char": 95.1
   },
   {
    "n": 10000,
    "recursion": 21290.5,
    "right_to_left": 21613.1,
    "skip_branch": 439.4,
    "every_char": 439.3
   }
  ],
  "last": [
   {
    "n": 5,
    "recursion": 53.7,
    "right_to_left": 77.3,
    "skip_branch": 47.1,
    "every_char": 49.3
   },
   {
    "n": 29,
    "recursion": 100.4,
    "right_to_left": 107.2,
    "skip_branch": 60.5,
    "every_char": 71.8
   },
   {
    "n": 101,
    "recursion": 267.5,
    "right_to_left": 208.5,
    "skip_branch": 105.4,
    "every_char": 152.9
   },
   {
    "n": 1001,
    "recursion": 2045.9,
    "right_to_left": 1385.7,
    "skip_branch": 648.2,
    "every_char": 1040.2
   },
   {
    "n": 10000,
    "recursion": 21371.2,
    "right_to_left": 13156,
    "skip_branch": 5998.5,
    "every_char": 9947.7
   }
  ],
  "skipped": [
   {
    "n": 5,
    "recursion": 53.6,
    "right_to_left": 77,
    "skip_branch": 46.9,
    "every_char": 49.3
   },
   {
    "n": 29,
    "recursion": 120.3,
    "right_to_left": 154.9,
    "skip_branch": 58.9,
    "every_char": 103.9
   },
   {
    "n": 101,
    "recursion": 381.8,
    "right_to_left": 426.7,
    "skip_branch": 108.2,
    "every_char": 291.2
   },
   {
    "n": 1001,
    "recursion": 3450.4,
    "right_to_left": 3611.3,
    "skip_branch": 576.8,
    "every_char": 2539.5
   },
   {
    "n": 10000,
    "recursion": 33878.9,
    "right_to_left": 35289.1,
    "skip_branch": 5289.3,
    "every_char": 25000.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
