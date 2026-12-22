// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_words": "pub fn length_of_last_word(s: String) -> i32 {\n    // Razmaci zaredom se računaju kao jedan, a oni sa krajeva se\n    // preskaču, pa praznih reči nema.\n    let words: Vec<&str> = s.split_whitespace().collect();\n\n    // Zadatak garantuje bar jednu reč. Bez nje bi odgovor bio 0.\n    words.last().map_or(0, |word| word.len() as i32)\n}\n",
  "backward_count": "pub fn length_of_last_word(s: String) -> i32 {\n    let length = s\n        .bytes()\n        .rev()\n        // Razmaci iza poslednje reči.\n        .skip_while(|&letter| letter == b' ')\n        // Sama reč. Prvi razmak prekida čitanje, pa se sve levo od\n        // njega i ne pogleda.\n        .take_while(|&letter| letter != b' ')\n        .count();\n\n    length as i32\n}\n",
  "cut_and_find": "pub fn length_of_last_word(s: String) -> i32 {\n    // Pogled na isti tekst, bez razmaka na kraju. Ništa se ne kopira.\n    let text = s.trim_ascii_end();\n\n    // Reč počinje odmah iza razmaka. Ako ga nema, ceo tekst je reč.\n    let start = text.rfind(' ').map_or(0, |space| space + 1);\n    (text.len() - start) as i32\n}\n",
  "forward_count": "pub fn length_of_last_word(s: String) -> i32 {\n    // current je dužina reči u kojoj smo, a length poslednje viđene.\n    let (mut current, mut length) = (0, 0);\n\n    for letter in s.bytes() {\n        if letter == b' ' {\n            // Reč je gotova, ali njena dužina ostaje u length: možda\n            // posle razmaka više nema reči.\n            current = 0;\n        } else {\n            current += 1;\n            length = current;\n        }\n    }\n    length\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 10,
    "all_words": 78.6,
    "forward_count": 16.7,
    "backward_count": 18.2,
    "cut_and_find": 24
   },
   {
    "n": 30,
    "all_words": 192.5,
    "forward_count": 30.5,
    "backward_count": 19.9,
    "cut_and_find": 25.8
   },
   {
    "n": 100,
    "all_words": 516.7,
    "forward_count": 78.6,
    "backward_count": 20.7,
    "cut_and_find": 26.9
   },
   {
    "n": 300,
    "all_words": 1395.6,
    "forward_count": 230.6,
    "backward_count": 27.3,
    "cut_and_find": 33.1
   },
   {
    "n": 1000,
    "all_words": 4631.3,
    "forward_count": 750.4,
    "backward_count": 51.8,
    "cut_and_find": 57.8
   },
   {
    "n": 3000,
    "all_words": 11620.2,
    "forward_count": 2234.4,
    "backward_count": 120.4,
    "cut_and_find": 126.5
   },
   {
    "n": 10000,
    "all_words": 43901.8,
    "forward_count": 7330.9,
    "backward_count": 274.1,
    "cut_and_find": 281.1
   }
  ],
  "one": [
   {
    "n": 10,
    "all_words": 65.3,
    "forward_count": 16.8,
    "backward_count": 13.1,
    "cut_and_find": 20
   },
   {
    "n": 30,
    "all_words": 95.9,
    "forward_count": 30.5,
    "backward_count": 23.7,
    "cut_and_find": 23.6
   },
   {
    "n": 100,
    "all_words": 188.8,
    "forward_count": 78.6,
    "backward_count": 68.2,
    "cut_and_find": 25.3
   },
   {
    "n": 300,
    "all_words": 461.4,
    "forward_count": 231.2,
    "backward_count": 182,
    "cut_and_find": 63.2
   },
   {
    "n": 1000,
    "all_words": 1395.2,
    "forward_count": 750,
    "backward_count": 576.3,
    "cut_and_find": 145.4
   },
   {
    "n": 3000,
    "all_words": 4107.2,
    "forward_count": 2236.1,
    "backward_count": 1702.3,
    "cut_and_find": 395.3
   },
   {
    "n": 10000,
    "all_words": 13490.7,
    "forward_count": 7332,
    "backward_count": 5548.3,
    "cut_and_find": 1184.1
   }
  ],
  "spaces": [
   {
    "n": 10,
    "all_words": 69.8,
    "forward_count": 16.9,
    "backward_count": 15.8,
    "cut_and_find": 21.6
   },
   {
    "n": 30,
    "all_words": 137.6,
    "forward_count": 30.5,
    "backward_count": 29.9,
    "cut_and_find": 38.3
   },
   {
    "n": 100,
    "all_words": 403.5,
    "forward_count": 78.6,
    "backward_count": 59.3,
    "cut_and_find": 75.2
   },
   {
    "n": 300,
    "all_words": 997.3,
    "forward_count": 231.8,
    "backward_count": 131.4,
    "cut_and_find": 160.3
   },
   {
    "n": 1000,
    "all_words": 3076.1,
    "forward_count": 748.3,
    "backward_count": 380.2,
    "cut_and_find": 463.5
   },
   {
    "n": 3000,
    "all_words": 8456.2,
    "forward_count": 2229.2,
    "backward_count": 1081.9,
    "cut_and_find": 1323.8
   },
   {
    "n": 10000,
    "all_words": 27278.1,
    "forward_count": 7324.4,
    "backward_count": 3475.8,
    "cut_and_find": 4257.8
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
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "rev",
     "rev.html"
    ],
    [
     "split_whitespace",
     "split-whitespace.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "trim",
     "trim.html"
    ]
   ]
  ]
 ]
};
