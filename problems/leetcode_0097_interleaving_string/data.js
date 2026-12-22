// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_diagonals": "pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {\n    if s1.len() + s2.len() != s3.len() {\n        return false;\n    }\n    let letter = |byte: u8| usize::from(byte - b'a');\n\n    // Za svako slovo: bit i je 1 ako to slovo stoji na mestu i prve reči.\n    let mut first = [0_u128; 26];\n    for (i, byte) in s1.bytes().enumerate() {\n        first[letter(byte)] |= 1 << i;\n    }\n    // Isto za drugu reč, ali čitanu od kraja. Zašto: vidi `allowed`.\n    let mut second = [0_u128; 26];\n    for (j, byte) in s2.bytes().rev().enumerate() {\n        second[letter(byte)] |= 1 << j;\n    }\n\n    // Bit i je 1 ako je dosad pročitano moglo da potroši baš i slova\n    // prve reči. Na početku je potrošeno nula. Do 100 slova staje u u128.\n    let mut used = 1_u128;\n\n    for (read, byte) in s3.bytes().enumerate() {\n        let byte = letter(byte);\n        // Slovo iz prve reči: potrošeno je jedno više, pa se bit pomera.\n        let from_first = (used & first[byte]) << 1;\n\n        // Slovo iz druge reči: i ostaje isto, a na redu je mesto\n        // read - i. Kad i raste, to mesto opada, pa je druga reč okrenuta\n        // i samo se pomeri da joj se mesta poklope sa bitovima i.\n        let allowed = if read < s2.len() {\n            second[byte] >> (s2.len() - 1 - read)\n        } else {\n            second[byte] << (read + 1 - s2.len())\n        };\n\n        used = from_first | (used & allowed);\n        // Nijedno stanje nije preživelo, pa ostatak ne može da pomogne.\n        if used == 0 {\n            return false;\n        }\n    }\n\n    // Sve je pročitano, i bar jedno stanje je ostalo.\n    true\n}\n",
  "brute_force": "pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {\n    /// Može li ostatak `c` da se složi od ostataka `a` i `b`?\n    fn weave(a: &[u8], b: &[u8], c: &[u8]) -> bool {\n        // Dužine se slažu, pa su tada potrošene i prve dve reči.\n        let Some((next, rest)) = c.split_first() else {\n            return true;\n        };\n        // Slovo iz prve reči, ako je baš ono na redu.\n        let from_a = a.first() == Some(next) && weave(&a[1..], b, rest);\n        // Kad to ne uspe, isto slovo iz druge. Oba pokušaja su potrebna:\n        // unapred se ne vidi koji izbor vodi do kraja.\n        from_a || (b.first() == Some(next) && weave(a, &b[1..], rest))\n    }\n\n    // Različit broj slova znači da sigurno ne može.\n    if s1.len() + s2.len() != s3.len() {\n        return false;\n    }\n    weave(s1.as_bytes(), s2.as_bytes(), s3.as_bytes())\n}\n",
  "memo": "pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {\n    struct Words<'a> {\n        a: &'a [u8],\n        b: &'a [u8],\n        c: &'a [u8],\n        /// dead[i][j]: odavde je već probano i ne može.\n        dead: Vec<Vec<bool>>,\n    }\n\n    impl Words<'_> {\n        /// Potrošeno je `i` slova prve i `j` slova druge reči.\n        fn weave(&mut self, i: usize, j: usize) -> bool {\n            // Mesto u trećoj reči nije poseban podatak: uvek je i + j.\n            let Some(&next) = self.c.get(i + j) else {\n                return true;\n            };\n            if self.dead[i][j] {\n                return false;\n            }\n            if self.a.get(i) == Some(&next) && self.weave(i + 1, j) {\n                return true;\n            }\n            if self.b.get(j) == Some(&next) && self.weave(i, j + 1) {\n                return true;\n            }\n            // Uspeh odmah prekida celu pretragu, pa se pamti samo neuspeh.\n            self.dead[i][j] = true;\n            false\n        }\n    }\n\n    if s1.len() + s2.len() != s3.len() {\n        return false;\n    }\n    let dead = vec![vec![false; s2.len() + 1]; s1.len() + 1];\n    let (a, b, c) = (s1.as_bytes(), s2.as_bytes(), s3.as_bytes());\n    Words { a, b, c, dead }.weave(0, 0)\n}\n",
  "one_row": "pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {\n    if s1.len() + s2.len() != s3.len() {\n        return false;\n    }\n    let (a, b, c) = (s1.as_bytes(), s2.as_bytes(), s3.as_bytes());\n\n    // row[j]: može li početak treće reči da se složi od dosad uzetih\n    // slova prve i prvih j slova druge. Ni od čega se slaže prazna reč.\n    let mut row = vec![false; b.len() + 1];\n    row[0] = true;\n\n    // Prvi red: samo slova druge reči, dok se redom poklapaju.\n    for j in 0..b.len() {\n        row[j + 1] = row[j] && b[j] == c[j];\n    }\n\n    for i in 0..a.len() {\n        // Prva kolona: samo slova prve reči.\n        row[0] = row[0] && a[i] == c[i];\n        for j in 0..b.len() {\n            // Slovo treće reči koje se uzima pri ulasku u ovo polje.\n            let next = c[i + j + 1];\n            // Odozgo se dolazi slovom prve reči. row[j + 1] je još uvek\n            // vrednost iz prethodnog reda.\n            let down = row[j + 1] & (a[i] == next);\n            // Sleva se dolazi slovom druge reči; row[j] je već nova.\n            let right = row[j] & (b[j] == next);\n            row[j + 1] = down | right;\n        }\n    }\n\n    row[b.len()]\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 2,
    "brute_force": 97.3,
    "memo": 210.8,
    "one_row": 125.6,
    "bit_diagonals": 124.6
   },
   {
    "n": 5,
    "brute_force": 150.2,
    "memo": 365.1,
    "one_row": 197.6,
    "bit_diagonals": 180.8
   },
   {
    "n": 10,
    "brute_force": 251.2,
    "memo": 669.6,
    "one_row": 322.9,
    "bit_diagonals": 237.1
   },
   {
    "n": 20,
    "brute_force": null,
    "memo": 1217.1,
    "one_row": 833.5,
    "bit_diagonals": 374.1
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 4034.3,
    "one_row": 4633.5,
    "bit_diagonals": 769.9
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 7897.5,
    "one_row": 17546.9,
    "bit_diagonals": 1496.3
   }
  ],
  "distinct": [
   {
    "n": 2,
    "brute_force": 106.6,
    "memo": 213.2,
    "one_row": 129.8,
    "bit_diagonals": 126.1
   },
   {
    "n": 5,
    "brute_force": 148.3,
    "memo": 330.6,
    "one_row": 182.9,
    "bit_diagonals": 168.1
   },
   {
    "n": 10,
    "brute_force": 239.5,
    "memo": 672.1,
    "one_row": 340.1,
    "bit_diagonals": 268.5
   },
   {
    "n": 20,
    "brute_force": 382.7,
    "memo": 1190.6,
    "one_row": 833,
    "bit_diagonals": 381.6
   },
   {
    "n": 50,
    "brute_force": 798.1,
    "memo": 4055.3,
    "one_row": 4662.6,
    "bit_diagonals": 788.5
   },
   {
    "n": 100,
    "brute_force": 1567.1,
    "memo": 8386.8,
    "one_row": 17616,
    "bit_diagonals": 1494.9
   }
  ],
  "dead_end": [
   {
    "n": 2,
    "brute_force": 120.1,
    "memo": 235.7,
    "one_row": 129.9,
    "bit_diagonals": 124
   },
   {
    "n": 5,
    "brute_force": 2153.9,
    "memo": 555.4,
    "one_row": 172,
    "bit_diagonals": 166.9
   },
   {
    "n": 10,
    "brute_force": 1649759.4,
    "memo": 1610.9,
    "one_row": 314.1,
    "bit_diagonals": 237.6
   },
   {
    "n": 20,
    "brute_force": null,
    "memo": 5592.5,
    "one_row": 835.3,
    "bit_diagonals": 373.4
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 31867.9,
    "one_row": 4651.3,
    "bit_diagonals": 769.8
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 119854.7,
    "one_row": 17587,
    "bit_diagonals": 1519.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ],
    [
     "Interleaving",
     "preplitanje.html"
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
     "Branchless search",
     "pretraga-bez-grananja.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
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
    ],
    [
     "Shift-And",
     "shift-and.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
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
    ]
   ]
  ]
 ]
};
