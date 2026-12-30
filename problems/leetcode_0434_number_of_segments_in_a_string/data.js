// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "split_words": "pub fn count_segments(s: String) -> i32 {\n    // Uzastopni razmaci se računaju kao jedan, a oni na krajevima se\n    // izostavljaju, pa praznih delova nema. Ništa se ne skuplja u niz.\n    s.split_whitespace().count() as i32\n}\n",
  "two_states": "pub fn count_segments(s: String) -> i32 {\n    #[derive(Clone, Copy)]\n    enum State {\n        Between,\n        Inside,\n    }\n\n    let mut count = 0;\n    // Pre prvog znaka nema reči, isto kao posle razmaka.\n    let mut state = State::Between;\n    for byte in s.bytes() {\n        state = match (state, byte) {\n            // Razmak završava reč, ako je bilo.\n            (_, b' ') => State::Between,\n            // Prvi znak posle razmaka: jedini prelaz koji broji.\n            (State::Between, _) => {\n                count += 1;\n                State::Inside\n            }\n            // Reč se samo nastavlja.\n            (State::Inside, _) => State::Inside,\n        };\n    }\n    count\n}\n",
  "word_starts": "pub fn count_segments(s: String) -> i32 {\n    let text = s.as_bytes();\n    // Prvi znak nema prethodnika, pa se gleda posebno.\n    let Some((&first, rest)) = text.split_first() else {\n        return 0;\n    };\n    // Svaki znak uz svog sledećeg; zip staje kad rest istekne.\n    // Znak & uvek računa oba uslova, pa u petlji nema grananja.\n    // u16 je dovoljan do 131.070 znakova: početak je najviše svaki drugi.\n    let later: u16 = text\n        .iter()\n        .zip(rest)\n        .map(|(&prev, &byte)| u16::from((prev == b' ') & (byte != b' ')))\n        .sum();\n    i32::from(first != b' ') + i32::from(later)\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 3,
    "split_words": 20.3,
    "two_states": 10.2,
    "word_starts": 9.8,
    "ascii_split": 12.4,
    "byte_sum": 9.1
   },
   {
    "n": 10,
    "split_words": 49.7,
    "two_states": 14.8,
    "word_starts": 13.5,
    "ascii_split": 29,
    "byte_sum": 12.8
   },
   {
    "n": 30,
    "split_words": 120.7,
    "two_states": 25.2,
    "word_starts": 18.2,
    "ascii_split": 71.1,
    "byte_sum": 19.2
   },
   {
    "n": 100,
    "split_words": 373.7,
    "two_states": 52.9,
    "word_starts": 25.2,
    "ascii_split": 208.2,
    "byte_sum": 19.5
   },
   {
    "n": 300,
    "split_words": 1097,
    "two_states": 147.3,
    "word_starts": 55.5,
    "ascii_split": 599,
    "byte_sum": 40
   }
  ],
  "spaces": [
   {
    "n": 3,
    "split_words": 28.9,
    "two_states": 10.2,
    "word_starts": 9.9,
    "ascii_split": 23.6,
    "byte_sum": 9.2
   },
   {
    "n": 10,
    "split_words": 70.7,
    "two_states": 14.9,
    "word_starts": 13.7,
    "ascii_split": 60.8,
    "byte_sum": 12.9
   },
   {
    "n": 30,
    "split_words": 179.8,
    "two_states": 25.5,
    "word_starts": 18.4,
    "ascii_split": 151.7,
    "byte_sum": 19.4
   },
   {
    "n": 100,
    "split_words": 561,
    "two_states": 53.1,
    "word_starts": 25.3,
    "ascii_split": 474.1,
    "byte_sum": 19.6
   },
   {
    "n": 300,
    "split_words": 1651.5,
    "two_states": 149.2,
    "word_starts": 55.9,
    "ascii_split": 1390.9,
    "byte_sum": 40.3
   }
  ],
  "one": [
   {
    "n": 3,
    "split_words": 18.3,
    "two_states": 10.2,
    "word_starts": 9.8,
    "ascii_split": 9.7,
    "byte_sum": 9.1
   },
   {
    "n": 10,
    "split_words": 35.8,
    "two_states": 14.9,
    "word_starts": 13.6,
    "ascii_split": 14,
    "byte_sum": 12.7
   },
   {
    "n": 30,
    "split_words": 74.3,
    "two_states": 25.3,
    "word_starts": 18.3,
    "ascii_split": 26.6,
    "byte_sum": 19.3
   },
   {
    "n": 100,
    "split_words": 186.8,
    "two_states": 52.8,
    "word_starts": 25.3,
    "ascii_split": 81.2,
    "byte_sum": 19.6
   },
   {
    "n": 300,
    "split_words": 507.4,
    "two_states": 147.4,
    "word_starts": 56.2,
    "ascii_split": 214.6,
    "byte_sum": 40.6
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
     "Finite automaton",
     "konacni-automat.html"
    ],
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
     "enum",
     "enum.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "split_whitespace",
     "split-whitespace.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
