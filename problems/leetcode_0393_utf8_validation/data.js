// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "automaton": "/// Stanje je broj nastavaka koji nedostaju, a peto stanje znači grešku.\npub fn valid_utf8(data: Vec<i32>) -> bool {\n    const BAD: u8 = 4;\n    // kolona je stanje: 0, 1, 2 ili 3 nastavka nedostaju, pa greška\n    const NEXT: [[u8; 5]; 9] = [\n        [0, BAD, BAD, BAD, BAD], // 0xxxxxxx: ceo znak\n        [BAD, 0, 1, 2, BAD],     // 10xxxxxx: nastavak\n        [1, BAD, BAD, BAD, BAD], // 110xxxxx: početak, još jedan\n        [2, BAD, BAD, BAD, BAD], // 1110xxxx: početak, još dva\n        [3, BAD, BAD, BAD, BAD], // 11110xxx: početak, još tri\n        [BAD; 5],                // pet i više jedinica ne postoji\n        [BAD; 5],\n        [BAD; 5],\n        [BAD; 5],\n    ];\n    let mut state = 0;\n    for x in data {\n        // vrsta bajta je broj vodećih jedinica, od 0 do 8\n        let kind = (x as u8).leading_ones() as usize;\n        state = NEXT[kind][usize::from(state)];\n    }\n    // iz greške nema izlaza, a 1, 2 i 3 znače prekinut znak\n    state == 0\n}\n",
  "counter": "/// Jedan broj je celo pamćenje: 0 znači da sledeći bajt počinje nov znak.\npub fn valid_utf8(data: Vec<i32>) -> bool {\n    let mut missing = 0;\n    for x in data {\n        // važi samo najnižih 8 bita broja\n        let byte = x as u8;\n        if missing > 0 {\n            // usred znaka sme da dođe samo nastavak, 10xxxxxx\n            if byte >> 6 != 0b10 {\n                return false;\n            }\n            missing -= 1;\n        } else if byte >> 7 == 0 {\n            // 0xxxxxxx: ceo znak u jednom bajtu\n        } else if byte >> 5 == 0b110 {\n            missing = 1;\n        } else if byte >> 4 == 0b1110 {\n            missing = 2;\n        } else if byte >> 3 == 0b11110 {\n            missing = 3;\n        } else {\n            // usamljen nastavak, ili pet i više vodećih jedinica\n            return false;\n        }\n    }\n    // započet znak mora i da se završi\n    missing == 0\n}\n",
  "groups": "/// Prvi bajt grupe sam kaže koliko ih je, pa se odmah skače na sledeću.\npub fn valid_utf8(data: Vec<i32>) -> bool {\n    let mut rest = data.as_slice();\n    while let Some(&first) = rest.first() {\n        // koliko jedinica stoji ispred prve nule, u najnižih 8 bita\n        let len = match (first as u8).leading_ones() {\n            0 => 1,\n            ones @ 2..=4 => ones as usize,\n            // jedna je usamljen nastavak, a pet i više ne postoji\n            _ => return false,\n        };\n        // `get` vraća None kad je grupa prekinuta krajem niza\n        let Some(tail) = rest.get(1..len) else {\n            return false;\n        };\n        if tail.iter().any(|x| x & 0b1100_0000 != 0b1000_0000) {\n            return false;\n        }\n        rest = &rest[len..];\n    }\n    true\n}\n",
  "local_rule": "/// Bez brojača koji ide od bajta do bajta, pa se proverava više odjednom.\npub fn valid_utf8(data: Vec<i32>) -> bool {\n    const BLOCK: usize = 64;\n    // ispred bloka stoje tri bajta pre njega; na početku su to nule\n    let mut bytes = [0_u8; 3 + BLOCK];\n    for part in data.chunks(BLOCK) {\n        let n = part.len();\n        for (byte, x) in bytes[3..].iter_mut().zip(part) {\n            *byte = *x as u8;\n        }\n        // ista mesta gledana četiri puta, svaki put pomereno za jedan\n        let (third, second) = (&bytes[..n], &bytes[1..][..n]);\n        let (first, now) = (&bytes[2..][..n], &bytes[3..][..n]);\n        let mut wrong = false;\n        for i in 0..n {\n            // traži ga 110 ili više jedan pre, 1110 ili više dva pre,\n            // ili 11110 tri pre\n            let mut expected = first[i] >= 0xC0;\n            expected |= second[i] >= 0xE0;\n            expected |= third[i] >= 0xF0;\n            let continuation = now[i] & 0xC0 == 0x80;\n            // bez izlaska iz petlje, da bi poređenja mogla da idu uporedo\n            wrong |= (expected != continuation) | (now[i] >= 0xF8);\n        }\n        if wrong {\n            return false;\n        }\n        // poslednja tri bajta ovog bloka su prva tri za sledeći\n        bytes.copy_within(n..n + 3, 0);\n    }\n    // posle kraja nema bajtova, pa ih niko ne sme ni očekivati\n    bytes[2] < 0xC0 && bytes[1] < 0xE0 && bytes[0] < 0xF0\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 10,
    "counter": 26.2,
    "groups": 32.8,
    "automaton": 27.3,
    "local_rule": 28.4,
    "shift_table": 21,
    "from_utf8": 46.2
   },
   {
    "n": 100,
    "counter": 159.1,
    "groups": 226.8,
    "automaton": 208.3,
    "local_rule": 90.5,
    "shift_table": 101.5,
    "from_utf8": 194.3
   },
   {
    "n": 1000,
    "counter": 1282.8,
    "groups": 1962.4,
    "automaton": 1829.7,
    "local_rule": 515.7,
    "shift_table": 754.3,
    "from_utf8": 1471.9
   },
   {
    "n": 10000,
    "counter": 12679,
    "groups": 19394.6,
    "automaton": 18136.9,
    "local_rule": 4906.8,
    "shift_table": 7274,
    "from_utf8": 14314.8
   },
   {
    "n": 20000,
    "counter": 25308.3,
    "groups": 38916.2,
    "automaton": 36386.8,
    "local_rule": 9892.5,
    "shift_table": 14616.4,
    "from_utf8": 28709.3
   }
  ],
  "ascii": [
   {
    "n": 10,
    "counter": 21.4,
    "groups": 29.3,
    "automaton": 27.4,
    "local_rule": 28.5,
    "shift_table": 20.9,
    "from_utf8": 42.4
   },
   {
    "n": 100,
    "counter": 131.2,
    "groups": 177.8,
    "automaton": 208.2,
    "local_rule": 89.6,
    "shift_table": 100.9,
    "from_utf8": 89
   },
   {
    "n": 1000,
    "counter": 1000.6,
    "groups": 1457.3,
    "automaton": 1832.4,
    "local_rule": 518.7,
    "shift_table": 760.6,
    "from_utf8": 487.5
   },
   {
    "n": 10000,
    "counter": 9781.8,
    "groups": 14289.8,
    "automaton": 18108.4,
    "local_rule": 4935.4,
    "shift_table": 7262.1,
    "from_utf8": 4285.9
   },
   {
    "n": 20000,
    "counter": 19690.8,
    "groups": 28883.9,
    "automaton": 36456.7,
    "local_rule": 9910,
    "shift_table": 14842.6,
    "from_utf8": 8659.2
   }
  ],
  "mixed": [
   {
    "n": 10,
    "counter": 48.2,
    "groups": 48.8,
    "automaton": 27.4,
    "local_rule": 28.5,
    "shift_table": 21,
    "from_utf8": 67.2
   },
   {
    "n": 100,
    "counter": 351.5,
    "groups": 373.4,
    "automaton": 208.5,
    "local_rule": 91.4,
    "shift_table": 101,
    "from_utf8": 408.1
   },
   {
    "n": 1000,
    "counter": 3189.5,
    "groups": 3498.9,
    "automaton": 1838.2,
    "local_rule": 522.5,
    "shift_table": 761.4,
    "from_utf8": 3634.2
   },
   {
    "n": 10000,
    "counter": 31534.8,
    "groups": 33451.2,
    "automaton": 18161.3,
    "local_rule": 4977,
    "shift_table": 7394.8,
    "from_utf8": 35952.5
   },
   {
    "n": 20000,
    "counter": 63099.5,
    "groups": 66879,
    "automaton": 36391.9,
    "local_rule": 10023.2,
    "shift_table": 14716.9,
    "from_utf8": 71858.5
   }
  ],
  "broken": [
   {
    "n": 10,
    "counter": 15,
    "groups": 14.8,
    "automaton": 27.4,
    "local_rule": 27.1,
    "shift_table": 20.9,
    "from_utf8": 36.8
   },
   {
    "n": 100,
    "counter": 45.4,
    "groups": 45.1,
    "automaton": 209.1,
    "local_rule": 65.7,
    "shift_table": 102.8,
    "from_utf8": 82.1
   },
   {
    "n": 1000,
    "counter": 192,
    "groups": 191.6,
    "automaton": 1837.8,
    "local_rule": 220.5,
    "shift_table": 762.1,
    "from_utf8": 433.5
   },
   {
    "n": 10000,
    "counter": 1667,
    "groups": 1713.5,
    "automaton": 18322.3,
    "local_rule": 1725.3,
    "shift_table": 7368.6,
    "from_utf8": 4019.9
   },
   {
    "n": 20000,
    "counter": 3387.8,
    "groups": 3387.8,
    "automaton": 36385.5,
    "local_rule": 3468.8,
    "shift_table": 14697.4,
    "from_utf8": 8120.8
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "UTF-8",
     "utf-8.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Finite automaton",
     "konacni-automat.html"
    ],
    [
     "Length prefix",
     "prefiks-duzine.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "Vec",
     "vec.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunks",
     "chunks.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "copy_within",
     "copy-within.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
