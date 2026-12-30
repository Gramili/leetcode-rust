// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letter_counts": "/// `left[k]` je koliko je k-tog slova azbuke ostalo iz prvog teksta.\npub fn find_the_difference(s: String, t: String) -> char {\n    let mut left = [0_u32; 26];\n    for letter in s.bytes() {\n        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25\n        left[usize::from(letter - b'a')] += 1;\n    }\n    for letter in t.bytes() {\n        let count = &mut left[usize::from(letter - b'a')];\n        if *count == 0 {\n            // u prvom tekstu ga nema toliko, dakle jedno je dodato\n            return char::from(letter);\n        }\n        *count -= 1;\n    }\n    unreachable!(\"drugi tekst ima jedno slovo više\")\n}\n",
  "sorting": "/// Uređuje oba teksta, pa ih poredi mesto po mesto.\npub fn find_the_difference(s: String, t: String) -> char {\n    // tekstovi su predati funkciji, pa sme da ih uredi u mestu\n    let (mut s, mut t) = (s.into_bytes(), t.into_bytes());\n    s.sort_unstable();\n    t.sort_unstable();\n    let differs = s.iter().zip(&t).position(|(a, b)| a != b);\n    // bez razlike je dodato slovo najveće, i stoji na kraju\n    char::from(t[differs.unwrap_or(s.len())])\n}\n",
  "sums": "/// Slova koja postoje u oba teksta se u razlici ponište.\npub fn find_the_difference(s: String, t: String) -> char {\n    // kod slova je najviše 122, pa u u32 staje i 35 miliona slova\n    let sum = |word: &str| word.bytes().map(u32::from).sum::<u32>();\n    // ostatak je kod jednog slova, dakle sigurno staje u bajt\n    char::from((sum(&t) - sum(&s)) as u8)\n}\n",
  "xor": "/// Čita oba teksta kao jedan niz bajtova.\npub fn find_the_difference(s: String, t: String) -> char {\n    // x ^ x je 0 i x ^ 0 je x, a redosled nije bitan\n    let extra = s\n        .bytes()\n        .chain(t.bytes())\n        .fold(0, |acc, letter| acc ^ letter);\n    char::from(extra)\n}\n"
 },
 "bench": {
  "old": [
   {
    "n": 1,
    "sorting": 13.7,
    "letter_counts": 17.6,
    "sums": 13.5,
    "xor": 12.2,
    "byte_sums": 12.8,
    "xor_loop": 12
   },
   {
    "n": 10,
    "sorting": 182.8,
    "letter_counts": 34.1,
    "sums": 17.1,
    "xor": 15.7,
    "byte_sums": 15.8,
    "xor_loop": 14.7
   },
   {
    "n": 30,
    "sorting": 405.1,
    "letter_counts": 64,
    "sums": 23.5,
    "xor": 20.9,
    "byte_sums": 21,
    "xor_loop": 17.3
   },
   {
    "n": 100,
    "sorting": 1947.9,
    "letter_counts": 186.6,
    "sums": 44.1,
    "xor": 24.5,
    "byte_sums": 22.5,
    "xor_loop": 21.1
   },
   {
    "n": 300,
    "sorting": 6713.5,
    "letter_counts": 533.4,
    "sums": 113.3,
    "xor": 39.9,
    "byte_sums": 38.7,
    "xor_loop": 37.6
   },
   {
    "n": 1000,
    "sorting": 18315.7,
    "letter_counts": 1755.9,
    "sums": 284.3,
    "xor": 85.4,
    "byte_sums": 82.8,
    "xor_loop": 78.6
   }
  ],
  "new": [
   {
    "n": 1,
    "sorting": 18.5,
    "letter_counts": 16.3,
    "sums": 13.7,
    "xor": 12.3,
    "byte_sums": 12.9,
    "xor_loop": 12.1
   },
   {
    "n": 10,
    "sorting": 180.7,
    "letter_counts": 21.6,
    "sums": 17.2,
    "xor": 15.7,
    "byte_sums": 15.8,
    "xor_loop": 14.8
   },
   {
    "n": 30,
    "sorting": 403.7,
    "letter_counts": 37.5,
    "sums": 23.5,
    "xor": 20.7,
    "byte_sums": 21,
    "xor_loop": 17.3
   },
   {
    "n": 100,
    "sorting": 1950.4,
    "letter_counts": 103.1,
    "sums": 43.7,
    "xor": 24.7,
    "byte_sums": 22.8,
    "xor_loop": 21.3
   },
   {
    "n": 300,
    "sorting": 6712.4,
    "letter_counts": 279.2,
    "sums": 113.6,
    "xor": 40.5,
    "byte_sums": 38.9,
    "xor_loop": 38
   },
   {
    "n": 1000,
    "sorting": 18321.3,
    "letter_counts": 884.2,
    "sums": 284.5,
    "xor": 85.8,
    "byte_sums": 83.4,
    "xor_loop": 79.2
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
     "Canonical form",
     "kanonski-oblik.html"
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
     "XOR",
     "xor.html"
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
     "chain",
     "chain.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
