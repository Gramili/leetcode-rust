// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "next_table": "/// Red `i` kaže gde je od mesta i nadalje prvo a, prvo b, i tako do z.\npub fn is_subsequence(s: String, t: String) -> bool {\n    /// Pravi se jednom za t i ne zavisi od s. Vrednost n znači „nema ga“.\n    fn prepare(t: &[u8]) -> Vec<[u32; 26]> {\n        let n = t.len();\n        let mut next = vec![[n as u32; 26]; n + 1];\n        for i in (0..n).rev() {\n            // isto što i jedno mesto dalje, osim za slovo koje stoji baš tu\n            next[i] = next[i + 1];\n            next[i][usize::from(t[i] - b'a')] = i as u32;\n        }\n        next\n    }\n\n    /// Jedno pitanje: za svako slovo jedno čitanje, ma koliko t bio dug.\n    fn contains(next: &[[u32; 26]], s: &[u8]) -> bool {\n        let none = next.len() - 1;\n        let mut from = 0;\n        for letter in s {\n            let place = next[from][usize::from(letter - b'a')] as usize;\n            if place == none {\n                return false;\n            }\n            // to mesto je potrošeno, traži se od sledećeg\n            from = place + 1;\n        }\n        true\n    }\n\n    contains(&prepare(t.as_bytes()), s.as_bytes())\n}\n",
  "positions": "/// Mesta se upisuju sleva, pa je svaki spisak uređen sam od sebe.\npub fn is_subsequence(s: String, t: String) -> bool {\n    /// Pravi se jednom za t: svako mesto uđe u tačno jedan spisak.\n    fn prepare(t: &[u8]) -> [Vec<u32>; 26] {\n        let mut places = [const { Vec::new() }; 26];\n        for (i, letter) in t.iter().enumerate() {\n            places[usize::from(letter - b'a')].push(i as u32);\n        }\n        places\n    }\n\n    /// Jedno pitanje: za svako slovo jedna pretraga u njegovom spisku.\n    fn contains(places: &[Vec<u32>; 26], s: &[u8]) -> bool {\n        let mut from = 0;\n        for letter in s {\n            let list = &places[usize::from(letter - b'a')];\n            // sva mesta pre `from` su na početku, jer je spisak uređen\n            let skipped = list.partition_point(|&place| place < from);\n            let Some(place) = list.get(skipped) else {\n                return false;\n            };\n            from = place + 1;\n        }\n        true\n    }\n\n    contains(&prepare(t.as_bytes()), s.as_bytes())\n}\n",
  "two_pointers": "/// Za svako slovo iz s uzima se prvo takvo u ostatku teksta t.\npub fn is_subsequence(s: String, t: String) -> bool {\n    // deo t koji još nije potrošen; njegov početak je drugi pokazivač\n    let mut rest = t.as_bytes();\n    for letter in s.bytes() {\n        // preskočena slova ne trebaju ni sledećima, pa se ne vraća po njih\n        let Some(skipped) = rest.iter().position(|&x| x == letter) else {\n            return false;\n        };\n        // najranije mesto je uvek dobro: iza njega ostaje najviše teksta\n        rest = &rest[skipped + 1..];\n    }\n    // svako slovo je našlo mesto; za prazno s petlja nije ni počela\n    true\n}\n"
 },
 "bench": {
  "spread": [
   {
    "n": 10,
    "two_pointers": 55.1,
    "next_table": 285.4,
    "positions": 431.9,
    "str_find": 67.1
   },
   {
    "n": 100,
    "two_pointers": 142.5,
    "next_table": 1059.8,
    "positions": 1820.2,
    "str_find": 248.6
   },
   {
    "n": 1000,
    "two_pointers": 1199.9,
    "next_table": 10202.3,
    "positions": 11261.4,
    "str_find": 2210.8
   },
   {
    "n": 10000,
    "two_pointers": 2069.7,
    "next_table": 105675.1,
    "positions": 41390.1,
    "str_find": 2986.8
   }
  ],
  "early": [
   {
    "n": 10,
    "two_pointers": 59.6,
    "next_table": 232.8,
    "positions": 459.5,
    "str_find": 80.7
   },
   {
    "n": 100,
    "two_pointers": 96.5,
    "next_table": 1062.9,
    "positions": 1783.9,
    "str_find": 193.1
   },
   {
    "n": 1000,
    "two_pointers": 677.5,
    "next_table": 9837.6,
    "positions": 10939.1,
    "str_find": 1717.8
   },
   {
    "n": 10000,
    "two_pointers": 779.6,
    "next_table": 105280.6,
    "positions": 41448.7,
    "str_find": 1815.7
   }
  ],
  "missing": [
   {
    "n": 10,
    "two_pointers": 43.6,
    "next_table": 236.4,
    "positions": 430.5,
    "str_find": 57.1
   },
   {
    "n": 100,
    "two_pointers": 142,
    "next_table": 1060.6,
    "positions": 1786.7,
    "str_find": 239.9
   },
   {
    "n": 1000,
    "two_pointers": 1185.3,
    "next_table": 10198.4,
    "positions": 10884.6,
    "str_find": 2187.5
   },
   {
    "n": 10000,
    "two_pointers": 6011.2,
    "next_table": 105699.6,
    "positions": 42162.5,
    "str_find": 3628.2
   }
  ],
  "many": [
   {
    "n": 10,
    "two_pointers": 19746.2,
    "next_table": 7269.2,
    "positions": 14685.2
   },
   {
    "n": 100,
    "two_pointers": 117055.8,
    "next_table": 22689.6,
    "positions": 90620.3
   },
   {
    "n": 1000,
    "two_pointers": 1144922,
    "next_table": 406247,
    "positions": 1588322
   },
   {
    "n": 10000,
    "two_pointers": 3897789,
    "next_table": 614677.5,
    "positions": 2386987
   }
  ],
  "questions": [
   {
    "n": 1,
    "two_pointers": 2920.7,
    "next_table": 106467.6,
    "positions": 39939.2
   },
   {
    "n": 10,
    "two_pointers": 39947.2,
    "next_table": 111360.3,
    "positions": 61009.6
   },
   {
    "n": 30,
    "two_pointers": 118382.7,
    "next_table": 121929.1,
    "positions": 107515.3
   },
   {
    "n": 100,
    "two_pointers": 390742.7,
    "next_table": 157963.3,
    "positions": 268316.8
   },
   {
    "n": 1000,
    "two_pointers": 3898278,
    "next_table": 613874.5,
    "positions": 2382798
   },
   {
    "n": 10000,
    "two_pointers": 39015398,
    "next_table": 5471935,
    "positions": 23521804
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
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backward DP",
     "dp-unazad.html"
    ],
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Inverted index",
     "invertovani-indeks.html"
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
     "Array",
     "niz.html"
    ],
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "const",
     "const.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
