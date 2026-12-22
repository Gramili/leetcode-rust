// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "pub fn is_isomorphic(s: String, t: String) -> bool {\n    // Ulaz je ASCII, pa je svaki znak jedan bajt.\n    let (s, t) = (s.as_bytes(), t.as_bytes());\n\n    for j in 0..s.len() {\n        for i in 0..j {\n            // Ista slova u s moraju da budu ista i u t, a različita\n            // različita. Jedno poređenje hvata oba smera.\n            if (s[i] == s[j]) != (t[i] == t[j]) {\n                return false;\n            }\n        }\n    }\n    true\n}\n",
  "canonical": "pub fn is_isomorphic(s: String, t: String) -> bool {\n    /// Reč bez imena slova: ostaje samo to šta se gde ponavlja.\n    fn shape(word: &str) -> Vec<usize> {\n        // Za svaki od 256 bajtova: gde je prvi put viđen.\n        let mut first = [None; 256];\n        (word.bytes().enumerate())\n            // Upiši mesto ako je prazno, a pročitaj ono što tu stoji.\n            .map(|(i, byte)| *first[usize::from(byte)].get_or_insert(i))\n            .collect()\n    }\n\n    shape(&s) == shape(&t)\n}\n",
  "last_seen": "pub fn is_isomorphic(s: String, t: String) -> bool {\n    // Za svaki od 256 bajtova: redni broj mesta gde je poslednji put bio,\n    // brojano od jedan. Nula znači da još nije viđen.\n    let mut last_s = [0; 256];\n    let mut last_t = [0; 256];\n\n    for (place, (a, b)) in (1..).zip(s.bytes().zip(t.bytes())) {\n        let seen_a = &mut last_s[usize::from(a)];\n        let seen_b = &mut last_t[usize::from(b)];\n\n        // Jedno poređenje: oba nova, ili oba poslednji put na istom mestu.\n        if seen_a != seen_b {\n            return false;\n        }\n        *seen_a = place;\n        *seen_b = place;\n    }\n    true\n}\n",
  "mapping": "pub fn is_isomorphic(s: String, t: String) -> bool {\n    // Oznaka praznog mesta. Bajt 0xFF ne postoji ni u jednom String-u.\n    const FREE: u8 = 0xFF;\n\n    // Za svaki bajt iz s: čime se zamenjuje.\n    let mut swap = [FREE; 256];\n    // Za svaki bajt iz t: da li je već nečija zamena.\n    let mut taken = [false; 256];\n\n    for (a, b) in s.bytes().zip(t.bytes()) {\n        let to = &mut swap[usize::from(a)];\n\n        // Već poznat par. Ovde se završi skoro svaki krug.\n        if *to == b {\n            continue;\n        }\n\n        // Slovo a ima drugu zamenu, ili je b već dato nekom drugom.\n        if *to != FREE || taken[usize::from(b)] {\n            return false;\n        }\n\n        // Novo slovo dobija slobodnu zamenu.\n        *to = b;\n        taken[usize::from(b)] = true;\n    }\n    true\n}\n"
 },
 "bench": {
  "letters": [
   {
    "n": 10,
    "all_pairs": 94.8,
    "canonical": 306.2,
    "last_seen": 97.5,
    "mapping": 65.7
   },
   {
    "n": 30,
    "all_pairs": 586.8,
    "canonical": 510,
    "last_seen": 122.9,
    "mapping": 146.8
   },
   {
    "n": 100,
    "all_pairs": 6322.9,
    "canonical": 806,
    "last_seen": 227.5,
    "mapping": 294.3
   },
   {
    "n": 300,
    "all_pairs": 57091.6,
    "canonical": 1260,
    "last_seen": 543.8,
    "mapping": 400.8
   },
   {
    "n": 1000,
    "all_pairs": 629598.4,
    "canonical": 2873.3,
    "last_seen": 1492.3,
    "mapping": 810.9
   },
   {
    "n": 3000,
    "all_pairs": 5812087.1,
    "canonical": 8202.4,
    "last_seen": 4572.8,
    "mapping": 2217
   },
   {
    "n": 10000,
    "all_pairs": 64599400.7,
    "canonical": 64955.8,
    "last_seen": 13927,
    "mapping": 6799.3
   },
   {
    "n": 50000,
    "all_pairs": null,
    "canonical": 387038.1,
    "last_seen": 68659.6,
    "mapping": 32898.2
   }
  ],
  "printable": [
   {
    "n": 10,
    "all_pairs": 95.3,
    "canonical": 296.3,
    "last_seen": 96.7,
    "mapping": 64.3
   },
   {
    "n": 30,
    "all_pairs": 569.3,
    "canonical": 401.4,
    "last_seen": 119.6,
    "mapping": 110.4
   },
   {
    "n": 100,
    "all_pairs": 6325.9,
    "canonical": 1131.2,
    "last_seen": 219.1,
    "mapping": 472.3
   },
   {
    "n": 300,
    "all_pairs": 57401.2,
    "canonical": 2245.9,
    "last_seen": 523.8,
    "mapping": 927.8
   },
   {
    "n": 1000,
    "all_pairs": 638996.6,
    "canonical": 3528.5,
    "last_seen": 1539.2,
    "mapping": 1205.4
   },
   {
    "n": 3000,
    "all_pairs": 5786666,
    "canonical": 8437.4,
    "last_seen": 4498.4,
    "mapping": 2400.6
   },
   {
    "n": 10000,
    "all_pairs": 63939363,
    "canonical": 26363.4,
    "last_seen": 13911.1,
    "mapping": 6965.7
   },
   {
    "n": 50000,
    "all_pairs": null,
    "canonical": 390121,
    "last_seen": 68401.7,
    "mapping": 32989.3
   }
  ],
  "same": [
   {
    "n": 10,
    "all_pairs": 94.4,
    "canonical": 284.1,
    "last_seen": 94.6,
    "mapping": 53.8
   },
   {
    "n": 30,
    "all_pairs": 584.6,
    "canonical": 341.8,
    "last_seen": 120.4,
    "mapping": 72.3
   },
   {
    "n": 100,
    "all_pairs": 6454.4,
    "canonical": 531.4,
    "last_seen": 221.7,
    "mapping": 122.5
   },
   {
    "n": 300,
    "all_pairs": 56843.5,
    "canonical": 1116.4,
    "last_seen": 519.2,
    "mapping": 279.1
   },
   {
    "n": 1000,
    "all_pairs": 629940.9,
    "canonical": 2779.9,
    "last_seen": 1460.3,
    "mapping": 755.9
   },
   {
    "n": 3000,
    "all_pairs": 5754870,
    "canonical": 8068.5,
    "last_seen": 4296.6,
    "mapping": 2155.4
   },
   {
    "n": 10000,
    "all_pairs": 64048286.7,
    "canonical": 26627.1,
    "last_seen": 13659.5,
    "mapping": 6944.9
   },
   {
    "n": 50000,
    "all_pairs": null,
    "canonical": 486009.9,
    "last_seen": 91350.4,
    "mapping": 32592.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bijection",
     "bijekcija.html"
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
     "Canonical form",
     "kanonski-oblik.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
