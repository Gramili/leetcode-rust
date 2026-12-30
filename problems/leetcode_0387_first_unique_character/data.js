// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_ends": "/// `best` je najranije do sada nađeno jedinstveno slovo.\npub fn first_uniq_char(s: String) -> i32 {\n    // nijedno mesto nije toliko veliko, pa dužina znači „nije nađeno“\n    let mut best = s.len();\n    for letter in 'a'..='z' {\n        // slova koje se ne javlja nema ni na jednom kraju\n        let Some(first) = s.find(letter) else {\n            continue;\n        };\n        if s.rfind(letter) == Some(first) {\n            // azbuka ne ide redom teksta, pa se traži najmanje mesto\n            best = best.min(first);\n        }\n    }\n    if best < s.len() { best as i32 } else { -1 }\n}\n",
  "brute_force": "/// Vraća prvo mesto čije se slovo ne javlja nigde drugde.\npub fn first_uniq_char(s: String) -> i32 {\n    let s = s.as_bytes();\n    for (i, letter) in s.iter().enumerate() {\n        // `any` staje čim nađe ponavljanje\n        let repeated = s\n            .iter()\n            .enumerate()\n            .any(|(j, other)| j != i && other == letter);\n        if !repeated {\n            // ide se sleva, pa je prvo nađeno i najranije\n            return i as i32;\n        }\n    }\n    -1\n}\n",
  "first_place": "/// Tekst se čita jednom, a na kraju se bira najmanje od 26 mesta.\npub fn first_uniq_char(s: String) -> i32 {\n    // obe oznake su negativne, pa se ne mešaju sa mestima\n    const NONE: i32 = -1;\n    const MANY: i32 = -2;\n    let mut place = [NONE; 26];\n    for (i, letter) in s.bytes().enumerate() {\n        let seen = &mut place[usize::from(letter - b'a')];\n        // drugo pojavljivanje zauvek precrta slovo\n        *seen = if *seen == NONE { i as i32 } else { MANY };\n    }\n    // ostaju samo slova viđena jednom; među njima je najranije\n    place.into_iter().filter(|&p| p >= 0).min().unwrap_or(-1)\n}\n",
  "two_passes": "/// Vraća prvo mesto čiji je brojač na kraju tačno 1.\npub fn first_uniq_char(s: String) -> i32 {\n    let mut count = [0_u32; 26];\n    for letter in s.bytes() {\n        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25\n        count[usize::from(letter - b'a')] += 1;\n    }\n    // opet sleva, jer tabela ne zna gde je koje slovo stajalo\n    for (i, letter) in s.bytes().enumerate() {\n        if count[usize::from(letter - b'a')] == 1 {\n            return i as i32;\n        }\n    }\n    -1\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 10,
    "brute_force": 108.6,
    "both_ends": 267.5,
    "two_passes": 23.8,
    "first_place": 36.4
   },
   {
    "n": 100,
    "brute_force": 2465.1,
    "both_ends": 1086.7,
    "two_passes": 183.1,
    "first_place": 140.3
   },
   {
    "n": 300,
    "brute_force": 7917.1,
    "both_ends": 1277.2,
    "two_passes": 511.5,
    "first_place": 363.5
   },
   {
    "n": 1000,
    "brute_force": 26089.3,
    "both_ends": 1332.1,
    "two_passes": 1688.3,
    "first_place": 1146.2
   },
   {
    "n": 10000,
    "brute_force": 258239.4,
    "both_ends": 2228.5,
    "two_passes": 16694.2,
    "first_place": 11206.2
   },
   {
    "n": 100000,
    "brute_force": 2634213,
    "both_ends": 11243.5,
    "two_passes": 164387.5,
    "first_place": 112066.5
   }
  ],
  "last": [
   {
    "n": 10,
    "brute_force": 90.2,
    "both_ends": 264.9,
    "two_passes": 23.6,
    "first_place": 49.3
   },
   {
    "n": 100,
    "brute_force": 2510,
    "both_ends": 1103.3,
    "two_passes": 186.7,
    "first_place": 150.1
   },
   {
    "n": 300,
    "brute_force": 8102.9,
    "both_ends": 1296,
    "two_passes": 513.4,
    "first_place": 373.5
   },
   {
    "n": 1000,
    "brute_force": 26866.6,
    "both_ends": 1366.1,
    "two_passes": 1662.4,
    "first_place": 1156.8
   },
   {
    "n": 10000,
    "brute_force": 272800.6,
    "both_ends": 2262.2,
    "two_passes": 16418.9,
    "first_place": 11219.5
   },
   {
    "n": 100000,
    "brute_force": 2706706,
    "both_ends": 11289.8,
    "two_passes": 164543.4,
    "first_place": 112869.7
   }
  ],
  "first": [
   {
    "n": 10,
    "brute_force": 13.2,
    "both_ends": 266,
    "two_passes": 16.6,
    "first_place": 49.3
   },
   {
    "n": 100,
    "brute_force": 91.1,
    "both_ends": 1120.9,
    "two_passes": 96.9,
    "first_place": 151.2
   },
   {
    "n": 300,
    "brute_force": 251.8,
    "both_ends": 1311.9,
    "two_passes": 266.5,
    "first_place": 372.9
   },
   {
    "n": 1000,
    "brute_force": 811.7,
    "both_ends": 1373.7,
    "two_passes": 862.4,
    "first_place": 1156.1
   },
   {
    "n": 10000,
    "brute_force": 8032.5,
    "both_ends": 2307.6,
    "two_passes": 8518.8,
    "first_place": 11200
   },
   {
    "n": 100000,
    "brute_force": 80056.5,
    "both_ends": 11679.2,
    "two_passes": 85173,
    "first_place": 112528.3
   }
  ],
  "blocks": [
   {
    "n": 10,
    "brute_force": 39.1,
    "both_ends": 215,
    "two_passes": 25.2,
    "first_place": 33.9
   },
   {
    "n": 100,
    "brute_force": 2389.3,
    "both_ends": 366.8,
    "two_passes": 245.1,
    "first_place": 216.1
   },
   {
    "n": 300,
    "brute_force": 18957.3,
    "both_ends": 870.5,
    "two_passes": 736.5,
    "first_place": 643.3
   },
   {
    "n": 1000,
    "brute_force": 201718.9,
    "both_ends": 2502.1,
    "two_passes": 2471.8,
    "first_place": 2130.1
   },
   {
    "n": 10000,
    "brute_force": 19832473.2,
    "both_ends": 21169.2,
    "two_passes": 24568.9,
    "first_place": 21262.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "both_ends": 214513.9,
    "two_passes": 247520.9,
    "first_place": 215610.6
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
     "Strings",
     "tekst.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "any and all",
     "any-i-all.html"
    ],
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
     "let else",
     "let-else.html"
    ],
    [
     "str::find",
     "str-find.html"
    ]
   ]
  ]
 ]
};
