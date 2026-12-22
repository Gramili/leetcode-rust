// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use std::collections::HashSet;\n\npub fn length_of_longest_substring(s: String) -> i32 {\n    // Zadatak garantuje ASCII, pa je jedan bajt jedan znak.\n    let bytes = s.as_bytes();\n    let mut best = 0;\n\n    // Svaki položaj isprobamo kao početak podniske.\n    for start in 0..bytes.len() {\n        // Skup je nov za svaki početak: ništa se ne pamti od ranije.\n        let mut seen = HashSet::new();\n\n        for &byte in &bytes[start..] {\n            // insert vraća false ako je znak već u skupu. Svaka duža\n            // podniska sa istim početkom bi sadržala isto ponavljanje.\n            if !seen.insert(byte) {\n                break;\n            }\n        }\n\n        // U skupu su tačno znakovi podniske koja počinje na start.\n        best = best.max(seen.len());\n    }\n\n    best as i32\n}\n",
  "last_seen": "pub fn length_of_longest_substring(s: String) -> i32 {\n    // Za svaki ASCII znak: indeks iza njegovog poslednjeg pojavljivanja.\n    // Nula znači da znak još nije viđen, pa Option nije potreban.\n    let mut next_start = [0; 128];\n\n    let mut left = 0;\n    let mut best = 0;\n\n    for (right, byte) in s.bytes().enumerate() {\n        // Kod znaka je ujedno indeks u tabeli.\n        let slot = &mut next_start[usize::from(byte)];\n\n        // Ako je znak već u prozoru, prozor mora da počne iza njega.\n        // Bez max bi zastareo položaj vratio levi kraj unazad.\n        left = left.max(*slot);\n\n        // Od sada je ovo poslednje pojavljivanje tog znaka.\n        *slot = right + 1;\n\n        // Prozor od left do right nema ponavljanja.\n        best = best.max(right + 1 - left);\n    }\n\n    best as i32\n}\n",
  "last_seen_map": "use std::collections::HashMap;\n\npub fn length_of_longest_substring(s: String) -> i32 {\n    // Za svaki viđen znak: mesto iza njegovog poslednjeg pojavljivanja.\n    let mut next_start = HashMap::new();\n    let mut left = 0;\n    let mut best = 0;\n\n    // chars, a ne bytes: slovo kao što je č zauzima dva bajta, a treba\n    // da se broji kao jedan znak. Zato i indeks broji znakove.\n    for (right, c) in s.chars().enumerate() {\n        // Jedan poziv upisuje novi položaj i vraća stari, ako postoji.\n        if let Some(old) = next_start.insert(c, right + 1) {\n            // Stari položaj može da bude i levo od prozora, pa treba max.\n            left = left.max(old);\n        }\n\n        // Prozor od left do right nema ponavljanja.\n        best = best.max(right + 1 - left);\n    }\n\n    best as i32\n}\n",
  "window_set": "use std::collections::HashSet;\n\npub fn length_of_longest_substring(s: String) -> i32 {\n    let bytes = s.as_bytes();\n\n    // U skupu su uvek tačno znakovi iz prozora bytes[left..=right].\n    let mut window = HashSet::new();\n    let mut left = 0;\n    let mut best = 0;\n\n    // Desni kraj ide kroz ceo tekst, po jedan znak u svakom krugu.\n    for (right, &byte) in bytes.iter().enumerate() {\n        // Dok je isti znak još u prozoru, izbacuj znakove sleva.\n        // Poslednji izbačen je baš taj raniji primerak.\n        while window.contains(&byte) {\n            window.remove(&bytes[left]);\n            left += 1;\n        }\n\n        // Sada znak sigurno nije u prozoru, pa sme da uđe.\n        window.insert(byte);\n\n        // Prozor je ispravan; uporedi ga sa najdužim do sada.\n        best = best.max(right + 1 - left);\n    }\n\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 1466.8,
    "window_set": 451.7,
    "last_seen_map": 641.7,
    "last_seen": 70.3
   },
   {
    "n": 30,
    "brute_force": 6304,
    "window_set": 1855.6,
    "last_seen_map": 1473.4,
    "last_seen": 112.1
   },
   {
    "n": 100,
    "brute_force": 29283.9,
    "window_set": 7605.1,
    "last_seen_map": 5409.6,
    "last_seen": 260.9
   },
   {
    "n": 300,
    "brute_force": 97302.2,
    "window_set": 23789.6,
    "last_seen_map": 10500,
    "last_seen": 685.6
   },
   {
    "n": 1000,
    "brute_force": 368916.9,
    "window_set": 80042.2,
    "last_seen_map": 26467.2,
    "last_seen": 2171.2
   },
   {
    "n": 3000,
    "brute_force": 1166931,
    "window_set": 243061.8,
    "last_seen_map": 72494.8,
    "last_seen": 6397.8
   },
   {
    "n": 10000,
    "brute_force": 4118805.3,
    "window_set": 823941.5,
    "last_seen_map": 236828,
    "last_seen": 21164.8
   },
   {
    "n": 50000,
    "brute_force": 21291962,
    "window_set": 4111601,
    "last_seen_map": 1119221.9,
    "last_seen": 104774.9
   }
  ],
  "cycle": [
   {
    "n": 10,
    "brute_force": 1468.5,
    "window_set": 452.8,
    "last_seen_map": 641.9,
    "last_seen": 71.2
   },
   {
    "n": 30,
    "brute_force": 17453.9,
    "window_set": 2364.3,
    "last_seen_map": 2346.3,
    "last_seen": 112.5
   },
   {
    "n": 100,
    "brute_force": 262108.1,
    "window_set": 7092,
    "last_seen_map": 5502.7,
    "last_seen": 262.1
   },
   {
    "n": 300,
    "brute_force": 1203375.4,
    "window_set": 24022.8,
    "last_seen_map": 10205.1,
    "last_seen": 684
   },
   {
    "n": 1000,
    "brute_force": 4494955.3,
    "window_set": 80296.9,
    "last_seen_map": 26700.2,
    "last_seen": 2168.8
   },
   {
    "n": 3000,
    "brute_force": 13904142.6,
    "window_set": 238368.7,
    "last_seen_map": 71928.7,
    "last_seen": 6421.9
   },
   {
    "n": 10000,
    "brute_force": 46845897.7,
    "window_set": 791466.8,
    "last_seen_map": 232855.1,
    "last_seen": 21227
   },
   {
    "n": 50000,
    "brute_force": 234992933,
    "window_set": 3949006.3,
    "last_seen_map": 1147565.9,
    "last_seen": 105198.6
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "HashSet",
     "hashset.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
    ]
   ]
  ]
 ]
};
