// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "row_masks": "/// Vreme O(L), gde je L ukupan broj slova.\npub fn find_words(mut words: Vec<String>) -> Vec<String> {\n    /// Skup slova teksta: bit 1 je a, bit 26 je z.\n    const fn letters(text: &str) -> u32 {\n        let (bytes, mut set, mut i) = (text.as_bytes(), 0, 0);\n        // `const` funkcija još ne sme da ima petlju `for`\n        while i < bytes.len() {\n            // donjih pet bitova: isti su za veliko i malo slovo\n            set |= 1 << (bytes[i] & 31);\n            i += 1;\n        }\n        set\n    }\n    // maske računa prevodilac, iz samih redova tastature\n    const TOP: u32 = letters(\"qwertyuiop\");\n    const HOME: u32 = letters(\"asdfghjkl\");\n    const BOTTOM: u32 = letters(\"zxcvbnm\");\n\n    words.retain(|word| {\n        let set = letters(word);\n        // van reda ne sme da ostane nijedno slovo reči\n        [TOP, HOME, BOTTOM].iter().any(|row| set & !row == 0)\n    });\n    words\n}\n",
  "row_sets": "use std::collections::HashSet;\n\n/// Vreme O(L), gde je L ukupan broj slova; do tri pokušaja po reči.\npub fn find_words(words: Vec<String>) -> Vec<String> {\n    let rows = [\"qwertyuiop\", \"asdfghjkl\", \"zxcvbnm\"];\n    let rows = rows.map(|row| HashSet::<char>::from_iter(row.chars()));\n\n    let one_row = |word: &String| {\n        // kopija samo za proveru; vraća se reč kakva je bila\n        let low = word.to_ascii_lowercase();\n        let fits = |row: &HashSet<_>| low.chars().all(|c| row.contains(&c));\n        // red koji sadrži sva slova; dva takva ne postoje\n        rows.iter().any(fits)\n    };\n    words.into_iter().filter(one_row).collect()\n}\n",
  "row_table": "/// Vreme O(L), gde je L ukupan broj slova; staje se na prvom stranom.\npub fn find_words(mut words: Vec<String>) -> Vec<String> {\n    // red tastature za svako slovo, od a do z; gornji red je 0\n    const ROW: [u8; 26] = [\n        1, 2, 2, 1, 0, 1, 1, 1, 0, 1, 1, 1, 2, // a do m\n        2, 0, 0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 2, // n do z\n    ];\n    let row = |b: u8| ROW[(b.to_ascii_lowercase() - b'a') as usize];\n\n    // reči koje ne prolaze ispadaju, ostale ostaju istim redom\n    words.retain(|word| {\n        let first = row(word.as_bytes()[0]);\n        word.bytes().all(|b| row(b) == first)\n    });\n    words\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 2,
    "row_sets": 3257,
    "row_table": 371,
    "row_masks": 306,
    "mask_exit": 443,
    "table_all": 337
   },
   {
    "n": 5,
    "row_sets": 3676,
    "row_table": 495,
    "row_masks": 359,
    "mask_exit": 559,
    "table_all": 346
   },
   {
    "n": 10,
    "row_sets": 3761,
    "row_table": 500,
    "row_masks": 379,
    "mask_exit": 584,
    "table_all": 409
   },
   {
    "n": 30,
    "row_sets": 3850,
    "row_table": 514,
    "row_masks": 542,
    "mask_exit": 582,
    "table_all": 592
   },
   {
    "n": 100,
    "row_sets": 3975,
    "row_table": 512,
    "row_masks": 854,
    "mask_exit": 583,
    "table_all": 1144
   }
  ],
  "good": [
   {
    "n": 2,
    "row_sets": 2918,
    "row_table": 124,
    "row_masks": 182,
    "mask_exit": 224,
    "table_all": 94
   },
   {
    "n": 5,
    "row_sets": 3763,
    "row_table": 235,
    "row_masks": 208,
    "mask_exit": 281,
    "table_all": 117
   },
   {
    "n": 10,
    "row_sets": 5140,
    "row_table": 368,
    "row_masks": 278,
    "mask_exit": 373,
    "table_all": 175
   },
   {
    "n": 30,
    "row_sets": 10370,
    "row_table": 941,
    "row_masks": 394,
    "mask_exit": 751,
    "table_all": 345
   },
   {
    "n": 100,
    "row_sets": 28443,
    "row_table": 3029,
    "row_masks": 760,
    "mask_exit": 1738,
    "table_all": 904
   }
  ],
  "last": [
   {
    "n": 2,
    "row_sets": 3342,
    "row_table": 358,
    "row_masks": 317,
    "mask_exit": 469,
    "table_all": 333
   },
   {
    "n": 5,
    "row_sets": 4221,
    "row_table": 456,
    "row_masks": 349,
    "mask_exit": 523,
    "table_all": 346
   },
   {
    "n": 10,
    "row_sets": 5578,
    "row_table": 602,
    "row_masks": 375,
    "mask_exit": 612,
    "table_all": 404
   },
   {
    "n": 30,
    "row_sets": 10851,
    "row_table": 1179,
    "row_masks": 522,
    "mask_exit": 989,
    "table_all": 592
   },
   {
    "n": 100,
    "row_sets": 28902,
    "row_table": 3369,
    "row_masks": 854,
    "mask_exit": 2015,
    "table_all": 1147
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
     "Hash table",
     "hes-tabela.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "Bitmask",
     "bitmaska.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "to_ascii_lowercase and eq_ignore_ascii_case",
     "to-ascii-lowercase-i-eq-ignore-ascii-case.html"
    ]
   ]
  ]
 ]
};
