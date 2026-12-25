// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn num_distinct(s: String, t: String) -> i32 {\n    /// Na koliko načina se `wanted` dobija brisanjem slova iz `text`.\n    fn count(text: &[u8], wanted: &[u8]) -> i32 {\n        // Sve je sastavljeno. Ostatak duže reči se prosto obriše, a to je\n        // tačno jedan način.\n        let Some((need, later)) = wanted.split_first() else {\n            return 1;\n        };\n        // Slova je ponestalo, a nešto još nedostaje: nijedan način.\n        let Some((letter, rest)) = text.split_first() else {\n            return 0;\n        };\n        // Slovo se uzima, ali samo ako je baš ono na redu.\n        let taken = if letter == need {\n            count(rest, later)\n        } else {\n            0\n        };\n        // Slovo se preskače. To je uvek dozvoljeno, i kad se poklapa.\n        let skipped = count(rest, wanted);\n        // Ta dva izbora nemaju nijedan zajednički način, pa se sabiraju.\n        taken + skipped\n    }\n\n    count(s.as_bytes(), t.as_bytes())\n}\n",
  "letter_places": "pub fn num_distinct(s: String, t: String) -> i32 {\n    let (text, wanted) = (s.as_bytes(), t.as_bytes());\n    let (n, m) = (text.len(), wanted.len());\n    // Brisanjem se reč ne produžava.\n    if n < m {\n        return 0;\n    }\n\n    // Mesta su brojevi od 1 do m, a 0 znači \"nema više\". Za svako slovo\n    // se pamti njegovo poslednje mesto, a za svako mesto prethodno mesto\n    // istog slova. Tako se mesta čitaju otpozadi, bez pretrage.\n    let mut last = [0_usize; 256];\n    let mut before = vec![0; m + 1];\n\n    // ways[j]: broj načina za prvih j slova tražene reči.\n    let mut ways = vec![0_u32; m + 1];\n    ways[0] = 1;\n\n    for (i, &letter) in text.iter().enumerate() {\n        // Od i + 1 pročitanih slova se sastavlja najviše toliko, pa dalja\n        // mesta još ne mogu da prime ništa osim nule. Dodaju se redom.\n        if let Some(&added) = wanted.get(i) {\n            before[i + 1] = last[usize::from(added)];\n            last[usize::from(added)] = i + 1;\n        }\n\n        // Posle ovog slova ih ostaje n - i - 1. Mesto sa kog se ni sa\n        // svima njima ne stiže do kraja tražene reči više nije potrebno.\n        let lowest = (m + i + 1).saturating_sub(n).max(1);\n\n        let mut j = last[usize::from(letter)];\n        while j >= lowest {\n            // Premotavanje je namerno: odgovor sigurno staje u 32 bita.\n            ways[j] = ways[j].wrapping_add(ways[j - 1]);\n            j = before[j];\n        }\n    }\n\n    ways[m] as i32\n}\n",
  "memo": "pub fn num_distinct(s: String, t: String) -> i32 {\n    struct Words<'a> {\n        text: &'a [u8],\n        wanted: &'a [u8],\n        /// known[i][j]: broj načina od slova i, odnosno j, pa do kraja.\n        known: Vec<Vec<Option<u32>>>,\n    }\n\n    impl Words<'_> {\n        fn count(&mut self, i: usize, j: usize) -> u32 {\n            // Tražena reč je cela sastavljena.\n            if j == self.wanted.len() {\n                return 1;\n            }\n            // Ostalo je manje slova nego što treba, pa ne može.\n            if self.text.len() - i < self.wanted.len() - j {\n                return 0;\n            }\n            // Do istog para ostataka se stiže raznim brisanjima.\n            if let Some(ways) = self.known[i][j] {\n                return ways;\n            }\n            // Slovo i se preskoči, a ako se poklapa, probaj i da se uzme.\n            let mut ways = self.count(i + 1, j);\n            if self.text[i] == self.wanted[j] {\n                // Međurezultat sme da premaši 32 bita, a odgovor ne.\n                ways = ways.wrapping_add(self.count(i + 1, j + 1));\n            }\n            self.known[i][j] = Some(ways);\n            ways\n        }\n    }\n\n    let (text, wanted) = (s.as_bytes(), t.as_bytes());\n    let known = vec![vec![None; wanted.len()]; text.len()];\n    let mut words = Words {\n        text,\n        wanted,\n        known,\n    };\n    words.count(0, 0) as i32\n}\n",
  "one_row": "pub fn num_distinct(s: String, t: String) -> i32 {\n    let wanted = t.as_bytes();\n\n    // ways[j]: na koliko načina se prvih j slova tražene reči dobija iz\n    // dosad pročitanog dela duže reči. Prazna reč uvek na jedan način:\n    // sve se obriše.\n    let mut ways = vec![0_u32; wanted.len() + 1];\n    ways[0] = 1;\n\n    for letter in s.bytes() {\n        // Otpozadi: ways[j] mora da bude još uvek od pre ovog slova.\n        // Sleva nadesno bi isto slovo poslužilo dvaput.\n        for j in (0..wanted.len()).rev() {\n            if wanted[j] == letter {\n                // Ovo slovo produžava svaki način za prvih j slova.\n                // Međurezultat sme da se premota, a odgovor staje.\n                ways[j + 1] = ways[j + 1].wrapping_add(ways[j]);\n            }\n        }\n    }\n\n    ways[wanted.len()] as i32\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 4,
    "brute_force": 39.5,
    "memo": 178.3,
    "one_row": 80.9,
    "letter_places": 153.4
   },
   {
    "n": 10,
    "brute_force": 49.4,
    "memo": 404.9,
    "one_row": 146.8,
    "letter_places": 171.2
   },
   {
    "n": 20,
    "brute_force": 175.5,
    "memo": 711.3,
    "one_row": 348.3,
    "letter_places": 236.5
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 3085.7,
    "one_row": 1796,
    "letter_places": 485.6
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 6909,
    "one_row": 6861.6,
    "letter_places": 1134.6
   },
   {
    "n": 300,
    "brute_force": null,
    "memo": 79872.3,
    "one_row": 52982.6,
    "letter_places": 4976.9
   },
   {
    "n": 1000,
    "brute_force": null,
    "memo": 1663144.3,
    "one_row": 556388.2,
    "letter_places": 30279.2
   }
  ],
  "few": [
   {
    "n": 4,
    "brute_force": 96.2,
    "memo": 246.1,
    "one_row": 120.9,
    "letter_places": 186.5
   },
   {
    "n": 10,
    "brute_force": 659.5,
    "memo": 631.4,
    "one_row": 209.2,
    "letter_places": 256.7
   },
   {
    "n": 20,
    "brute_force": 19308.5,
    "memo": 1638.9,
    "one_row": 738.2,
    "letter_places": 439.9
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 8547.2,
    "one_row": 2461.3,
    "letter_places": 1335.5
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 28145.9,
    "one_row": 6690.2,
    "letter_places": 3846.4
   },
   {
    "n": 300,
    "brute_force": null,
    "memo": 274773,
    "one_row": 47835.8,
    "letter_places": 25986.3
   },
   {
    "n": 1000,
    "brute_force": null,
    "memo": 3773321,
    "one_row": 519178.5,
    "letter_places": 261955
   }
  ],
  "same": [
   {
    "n": 4,
    "brute_force": 101.6,
    "memo": 240.5,
    "one_row": 100.9,
    "letter_places": 175.5
   },
   {
    "n": 10,
    "brute_force": 3135.4,
    "memo": 690.4,
    "one_row": 157.1,
    "letter_places": 225.4
   },
   {
    "n": 20,
    "brute_force": 3101243,
    "memo": 2346.5,
    "one_row": 360.1,
    "letter_places": 390.2
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 10911.1,
    "one_row": 1680.1,
    "letter_places": 1599.9
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 37910.5,
    "one_row": 7257.8,
    "letter_places": 6048.7
   },
   {
    "n": 300,
    "brute_force": null,
    "memo": 377131,
    "one_row": 59285.7,
    "letter_places": 48225.5
   },
   {
    "n": 1000,
    "brute_force": null,
    "memo": 5161806.8,
    "one_row": 638974.9,
    "letter_places": 511946.8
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
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
