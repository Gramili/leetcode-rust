// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cross_out": "/// `rest` su slova izvora koja još nisu potrošena.\npub fn can_construct(ransom_note: String, magazine: String) -> bool {\n    if ransom_note.len() > magazine.len() {\n        return false;\n    }\n    let mut rest = magazine.into_bytes();\n    for letter in ransom_note.bytes() {\n        match rest.iter().position(|&other| other == letter) {\n            // red ostatka nije bitan, pa rupu popuni poslednje slovo\n            Some(i) => rest.swap_remove(i),\n            None => return false,\n        };\n    }\n    true\n}\n",
  "note_counts": "/// `need[k]` je koliko još k-tog slova azbuke treba naći u izvoru.\npub fn can_construct(ransom_note: String, magazine: String) -> bool {\n    // duža poruka ne može da se sastavi, ma koja slova bila\n    if ransom_note.len() > magazine.len() {\n        return false;\n    }\n    let mut need = [0_u32; 26];\n    for letter in ransom_note.bytes() {\n        need[usize::from(letter - b'a')] += 1;\n    }\n    // zbir svih brojača, da se tabela ne pregleda posle svakog slova\n    let mut missing = ransom_note.len();\n    for letter in magazine.bytes() {\n        let count = &mut need[usize::from(letter - b'a')];\n        if *count > 0 {\n            *count -= 1;\n            missing -= 1;\n            if missing == 0 {\n                // sve je nađeno, ostatak izvora se ne čita\n                return true;\n            }\n        }\n    }\n    // izvor je pročitan do kraja, a nešto još fali\n    missing == 0\n}\n",
  "sorting": "/// `next` je prvo slovo izvora koje još nije ni potrošeno ni preskočeno.\npub fn can_construct(ransom_note: String, magazine: String) -> bool {\n    if ransom_note.len() > magazine.len() {\n        return false;\n    }\n    // tekstovi su predati funkciji, pa sme da ih uredi u mestu\n    let mut note = ransom_note.into_bytes();\n    let mut source = magazine.into_bytes();\n    note.sort_unstable();\n    source.sort_unstable();\n    let mut next = 0;\n    for letter in note {\n        // manja slova od traženog ne trebaju ni ostatku poruke\n        while next < source.len() && source[next] < letter {\n            next += 1;\n        }\n        if source.get(next) != Some(&letter) {\n            return false;\n        }\n        // ovo slovo je potrošeno\n        next += 1;\n    }\n    true\n}\n",
  "source_counts": "/// `left[k]` je koliko je k-tog slova azbuke ostalo na raspolaganju.\npub fn can_construct(ransom_note: String, magazine: String) -> bool {\n    // duža poruka ne može da se sastavi, ma koja slova bila\n    if ransom_note.len() > magazine.len() {\n        return false;\n    }\n    let mut left = [0_u32; 26];\n    for letter in magazine.bytes() {\n        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25\n        left[usize::from(letter - b'a')] += 1;\n    }\n    for letter in ransom_note.bytes() {\n        let count = &mut left[usize::from(letter - b'a')];\n        if *count == 0 {\n            // ovog slova je ponestalo, ostatak poruke nije važan\n            return false;\n        }\n        *count -= 1;\n    }\n    true\n}\n"
 },
 "bench": {
  "same": [
   {
    "n": 10,
    "cross_out": 90,
    "sorting": 172.6,
    "source_counts": 30.1,
    "note_counts": 31,
    "two_tables": 48.1
   },
   {
    "n": 100,
    "cross_out": 1387,
    "sorting": 2017.3,
    "source_counts": 192.9,
    "note_counts": 216.4,
    "two_tables": 182.7
   },
   {
    "n": 1000,
    "cross_out": 24557.8,
    "sorting": 19489.7,
    "source_counts": 1757.3,
    "note_counts": 1978.1,
    "two_tables": 1501.4
   },
   {
    "n": 10000,
    "cross_out": 387160,
    "sorting": 164216.8,
    "source_counts": 17388.5,
    "note_counts": 19553.3,
    "two_tables": 14648
   },
   {
    "n": 100000,
    "cross_out": 5506365,
    "sorting": 1587449,
    "source_counts": 173488.9,
    "note_counts": 195146,
    "two_tables": 145811.4
   }
  ],
  "short": [
   {
    "n": 10,
    "cross_out": 21.3,
    "sorting": 96.3,
    "source_counts": 21.8,
    "note_counts": 24.2,
    "two_tables": 42.2
   },
   {
    "n": 100,
    "cross_out": 185.4,
    "sorting": 1159.2,
    "source_counts": 108.8,
    "note_counts": 155.1,
    "two_tables": 128.8
   },
   {
    "n": 1000,
    "cross_out": 2502.9,
    "sorting": 11111.5,
    "source_counts": 978.2,
    "note_counts": 775,
    "two_tables": 971.1
   },
   {
    "n": 10000,
    "cross_out": 35211.1,
    "sorting": 92209.2,
    "source_counts": 9524.9,
    "note_counts": 3989.1,
    "two_tables": 9275.4
   },
   {
    "n": 100000,
    "cross_out": 479576.4,
    "sorting": 873088.7,
    "source_counts": 94893.9,
    "note_counts": 27161.2,
    "two_tables": 92103.6
   }
  ],
  "missing": [
   {
    "n": 10,
    "cross_out": 15.2,
    "sorting": 165.6,
    "source_counts": 21.8,
    "note_counts": 49.2,
    "two_tables": 36.9
   },
   {
    "n": 100,
    "cross_out": 71,
    "sorting": 1928.2,
    "source_counts": 101.8,
    "note_counts": 450.4,
    "two_tables": 170.1
   },
   {
    "n": 1000,
    "cross_out": 560.7,
    "sorting": 18182.3,
    "source_counts": 890.6,
    "note_counts": 2871.8,
    "two_tables": 1483.1
   },
   {
    "n": 10000,
    "cross_out": 5414.9,
    "sorting": 153175.4,
    "source_counts": 8606.1,
    "note_counts": 24405.2,
    "two_tables": 14561.2
   },
   {
    "n": 100000,
    "cross_out": 53874.4,
    "sorting": 1466804,
    "source_counts": 86162.3,
    "note_counts": 210344.8,
    "two_tables": 145337.5
   }
  ],
  "far": [
   {
    "n": 10,
    "cross_out": 29,
    "sorting": 32.9,
    "source_counts": 27.7,
    "note_counts": 25.6,
    "two_tables": 44.4
   },
   {
    "n": 100,
    "cross_out": 1744.1,
    "sorting": 203.6,
    "source_counts": 251.7,
    "note_counts": 223.4,
    "two_tables": 199.3
   },
   {
    "n": 1000,
    "cross_out": 135748,
    "sorting": 1639.6,
    "source_counts": 2492,
    "note_counts": 2108.8,
    "two_tables": 1735.3
   },
   {
    "n": 10000,
    "cross_out": 13226330.1,
    "sorting": 16023,
    "source_counts": 25443.7,
    "note_counts": 21320.1,
    "two_tables": 17089.3
   },
   {
    "n": 100000,
    "cross_out": null,
    "sorting": 159402.1,
    "source_counts": 249592.8,
    "note_counts": 209241.2,
    "two_tables": 170369.4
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
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "get",
     "get.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
