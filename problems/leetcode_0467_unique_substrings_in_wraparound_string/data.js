// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_substrings": "use std::collections::HashSet;\n\n/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.\npub fn find_substring_in_wrapround_string(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    let mut found = HashSet::new();\n    for start in 0..bytes.len() {\n        let mut end = start + 1;\n        // jedno slovo je uvek ispravan deo\n        found.insert(&bytes[start..end]);\n        // čim jedan par ne valja, ne valja ni ijedan duži deo odavde\n        while end < bytes.len() && follows(bytes[end - 1], bytes[end]) {\n            end += 1;\n            found.insert(&bytes[start..end]);\n        }\n    }\n\n    /// Da li je b slovo odmah iza a, u krug.\n    fn follows(a: u8, b: u8) -> bool {\n        a + 1 == b || (a, b) == (b'z', b'a')\n    }\n\n    found.len() as i32\n}\n",
  "longest_by_end": "/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.\npub fn find_substring_in_wrapround_string(s: String) -> i32 {\n    // longest[x]: najduži ispravan deo koji se završava slovom x\n    let mut longest = [0; 26];\n    // koliko je dug ispravan deo koji se završava baš ovde\n    let mut length = 0;\n    // slovo koje bi produžilo deo; pre početka to nije nijedno\n    let mut wanted = 26;\n    for letter in s.bytes() {\n        let x = usize::from(letter - b'a');\n        // svako drugo slovo počinje nov deo, od samog sebe\n        length = if x == wanted { length + 1 } else { 1 };\n        // najduži na slovu x u sebi nosi sve kraće koji se tu završavaju\n        if length > longest[x] {\n            longest[x] = length;\n        }\n        // posle z dolazi a\n        wanted = if x == 25 { 0 } else { x + 1 };\n    }\n    longest.iter().sum()\n}\n",
  "runs_by_start": "/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.\npub fn find_substring_in_wrapround_string(s: String) -> i32 {\n    // longest[x]: najduži ispravan deo koji počinje slovom x\n    let mut longest = [0; 26];\n    let follows = |a: &u8, b: &u8| a + 1 == *b || (*a, *b) == (b'z', b'a');\n    // deonica je najduži komad u kom svako slovo prati prethodno\n    for run in s.as_bytes().chunk_by(follows) {\n        let best = &mut longest[usize::from(run[0] - b'a')];\n        *best = run.len().max(*best);\n    }\n    // Deo bez prvog slova počinje sledećim slovom, i kraći je za jedan.\n    // Dva kruga: deonica sa kraja azbuke prelazi preko z na početak.\n    let mut reach = 0_usize;\n    for x in (0..26).chain(0..26) {\n        reach = longest[x].max(reach.saturating_sub(1));\n        longest[x] = reach;\n    }\n    longest.iter().sum::<usize>() as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "all_substrings": 722.6,
    "longest_by_end": 36.8,
    "runs_by_start": 142.4,
    "branching": 60.1
   },
   {
    "n": 100,
    "all_substrings": 4476.6,
    "longest_by_end": 205.5,
    "runs_by_start": 377.5,
    "branching": 401.4
   },
   {
    "n": 1000,
    "all_substrings": 29619.2,
    "longest_by_end": 1875.9,
    "runs_by_start": 2737.2,
    "branching": 3814.2
   },
   {
    "n": 10000,
    "all_substrings": 270799.7,
    "longest_by_end": 18491.2,
    "runs_by_start": 25828.7,
    "branching": 37834.3
   },
   {
    "n": 100000,
    "all_substrings": 2664907.5,
    "longest_by_end": 184559.2,
    "runs_by_start": 257269.5,
    "branching": 377721.2
   }
  ],
  "short": [
   {
    "n": 10,
    "all_substrings": 1197.2,
    "longest_by_end": 36.8,
    "runs_by_start": 160.5,
    "branching": 73.2
   },
   {
    "n": 100,
    "all_substrings": 8407.8,
    "longest_by_end": 206.6,
    "runs_by_start": 503.2,
    "branching": 529.6
   },
   {
    "n": 1000,
    "all_substrings": 50577.4,
    "longest_by_end": 1876.5,
    "runs_by_start": 3894.8,
    "branching": 4932.9
   },
   {
    "n": 10000,
    "all_substrings": 451257.2,
    "longest_by_end": 18546.4,
    "runs_by_start": 44978.7,
    "branching": 58567
   },
   {
    "n": 100000,
    "all_substrings": 5323459,
    "longest_by_end": 219151.2,
    "runs_by_start": 448746.8,
    "branching": 581519.7
   }
  ],
  "runs": [
   {
    "n": 10,
    "all_substrings": 3755.4,
    "longest_by_end": 43.8,
    "runs_by_start": 156.3,
    "branching": 49
   },
   {
    "n": 100,
    "all_substrings": 74114.3,
    "longest_by_end": 205.5,
    "runs_by_start": 272.5,
    "branching": 283.5
   },
   {
    "n": 1000,
    "all_substrings": 464236.6,
    "longest_by_end": 1881.1,
    "runs_by_start": 1554.8,
    "branching": 2552.4
   },
   {
    "n": 10000,
    "all_substrings": 3825493.5,
    "longest_by_end": 18444.5,
    "runs_by_start": 14231.5,
    "branching": 25160.4
   },
   {
    "n": 100000,
    "all_substrings": 37933123,
    "longest_by_end": 184197.4,
    "runs_by_start": 140937.6,
    "branching": 251573.4
   }
  ],
  "one": [
   {
    "n": 10,
    "all_substrings": 3280.6,
    "longest_by_end": 37.1,
    "runs_by_start": 128.3,
    "branching": 45.5
   },
   {
    "n": 100,
    "all_substrings": 373538.2,
    "longest_by_end": 205.3,
    "runs_by_start": 217,
    "branching": 145
   },
   {
    "n": 1000,
    "all_substrings": 82462708.8,
    "longest_by_end": 1869,
    "runs_by_start": 945.1,
    "branching": 873
   },
   {
    "n": 10000,
    "all_substrings": null,
    "longest_by_end": 18461.3,
    "runs_by_start": 8166.5,
    "branching": 8091.1
   },
   {
    "n": 100000,
    "all_substrings": null,
    "longest_by_end": 184308.4,
    "runs_by_start": 80550.9,
    "branching": 80902.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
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
     "HashSet",
     "hashset.html"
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
     "chain",
     "chain.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ]
   ]
  ]
 ]
};
