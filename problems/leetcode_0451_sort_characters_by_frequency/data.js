// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buckets": "pub fn frequency_sort(s: String) -> String {\n    let mut text = s.into_bytes();\n    // Znaci su slova i cifre, pa je svaki kod manji od 128.\n    let mut count = [0_u32; 128];\n    for &c in &text {\n        count[c as usize] += 1;\n    }\n    // Dovoljno je kanti do najvećeg broja pojavljivanja, ne do dužine.\n    let most = count.iter().copied().max().unwrap_or(0);\n    let mut buckets = vec![Vec::new(); most as usize + 1];\n    // Od '0' do 'z' su sve cifre i slova; ostali imaju nulu.\n    for c in b'0'..=b'z' {\n        let times = count[c as usize] as usize;\n        if times > 0 {\n            buckets[times].push(c);\n        }\n    }\n    // Ulaz više ne treba, pa odgovor ide u istu memoriju.\n    text.clear();\n    for (times, letters) in buckets.iter().enumerate().rev() {\n        for &c in letters {\n            text.resize(text.len() + times, c);\n        }\n    }\n    String::from_utf8(text).unwrap()\n}\n",
  "sort_letters": "use std::cmp::Reverse;\n\npub fn frequency_sort(s: String) -> String {\n    let mut text = s.into_bytes();\n    // Znaci su slova i cifre, pa je svaki kod manji od 128.\n    let mut count = [0_u32; 128];\n    for &c in &text {\n        count[c as usize] += 1;\n    }\n    // Od celog teksta ostaje spisak u kom je svaki znak jednom. Od '0'\n    // do 'z' su sve cifre i slova, a mesta između njih imaju nulu.\n    let mut letters: Vec<u8> = Vec::with_capacity(62);\n    letters.extend((b'0'..=b'z').filter(|&c| count[c as usize] > 0));\n    letters.sort_unstable_by_key(|&c| Reverse(count[c as usize]));\n    // Ulaz više ne treba, pa odgovor ide u istu memoriju.\n    text.clear();\n    for c in letters {\n        text.resize(text.len() + count[c as usize] as usize, c);\n    }\n    String::from_utf8(text).unwrap()\n}\n",
  "sort_text": "use std::cmp::Reverse;\n\npub fn frequency_sort(s: String) -> String {\n    let mut text = s.into_bytes();\n    // Znaci su slova i cifre, pa je svaki kod manji od 128.\n    let mut count = [0_u32; 128];\n    for &c in &text {\n        count[c as usize] += 1;\n    }\n    // Drugi deo ključa drži iste znakove zajedno kad dva različita\n    // imaju jednak broj. Bez njega bi smeli da se izmešaju.\n    text.sort_unstable_by_key(|&c| (Reverse(count[c as usize]), c));\n    String::from_utf8(text).unwrap()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "sort_text": 199.2,
    "buckets": 449.2,
    "sort_letters": 279.9
   },
   {
    "n": 100,
    "sort_text": 2488.2,
    "buckets": 1087,
    "sort_letters": 1162.7
   },
   {
    "n": 1000,
    "sort_text": 29695.4,
    "buckets": 3527.4,
    "sort_letters": 2292.7
   },
   {
    "n": 10000,
    "sort_text": 215321.1,
    "buckets": 14886.8,
    "sort_letters": 9605.3
   },
   {
    "n": 100000,
    "sort_text": 2054245,
    "buckets": 122227.9,
    "sort_letters": 89794
   },
   {
    "n": 500000,
    "sort_text": 10104069,
    "buckets": 579200.1,
    "sort_letters": 440758.2
   }
  ],
  "few": [
   {
    "n": 10,
    "sort_text": 166.3,
    "buckets": 429.4,
    "sort_letters": 213.7
   },
   {
    "n": 100,
    "sort_text": 1613.4,
    "buckets": 885,
    "sort_letters": 299.5
   },
   {
    "n": 1000,
    "sort_text": 11122.2,
    "buckets": 3190.1,
    "sort_letters": 1234.2
   },
   {
    "n": 10000,
    "sort_text": 103202.2,
    "buckets": 27361.3,
    "sort_letters": 10355.9
   },
   {
    "n": 100000,
    "sort_text": 972864.3,
    "buckets": 286816.2,
    "sort_letters": 101618.3
   },
   {
    "n": 500000,
    "sort_text": 4813643,
    "buckets": 1546122.2,
    "sort_letters": 514537.3
   }
  ],
  "one": [
   {
    "n": 10,
    "sort_text": 80.3,
    "buckets": 351.6,
    "sort_letters": 174.7
   },
   {
    "n": 100,
    "sort_text": 413.7,
    "buckets": 1044.5,
    "sort_letters": 359.2
   },
   {
    "n": 1000,
    "sort_text": 3729.2,
    "buckets": 6077.3,
    "sort_letters": 2219.9
   },
   {
    "n": 10000,
    "sort_text": 36497.7,
    "buckets": 59851,
    "sort_letters": 20560.3
   },
   {
    "n": 100000,
    "sort_text": 363111.8,
    "buckets": 632006.2,
    "sort_letters": 204036.6
   },
   {
    "n": 500000,
    "sort_text": 1818682,
    "buckets": 4080031.5,
    "sort_letters": 1027349.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Value buckets",
     "kante-po-vrednosti.html"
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
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "resize",
     "resize.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
