// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letter_counts": "/// Prvo se prebroji sve, a parnost se gleda tek na kraju.\npub fn can_permute_palindrome(s: String) -> bool {\n    let mut count = [0_u32; 26];\n    for letter in s.bytes() {\n        // slovo je redni broj u tabeli: a je 0, z je 25\n        count[usize::from(letter - b'a')] += 1;\n    }\n    // sredina prima najviše jedno slovo bez para\n    count.iter().filter(|&&times| times % 2 == 1).count() <= 1\n}\n",
  "parity_mask": "/// Bit slova je 1 dok se ono pojavilo neparan broj puta.\npub fn can_permute_palindrome(s: String) -> bool {\n    let mut odd = 0_u32;\n    for letter in s.bytes() {\n        // obrni bit tog slova, a ostale ne diraj\n        odd ^= 1 << (letter - b'a');\n    }\n    // jedinica je onoliko koliko ima slova bez para\n    odd.count_ones() <= 1\n}\n",
  "sorting": "/// Uredi slova, podeli ih na grupe jednakih i pogledaj dužine grupa.\npub fn can_permute_palindrome(s: String) -> bool {\n    // reč je predata funkciji, pa sme da je menja u mestu\n    let mut letters = s.into_bytes();\n    letters.sort_unstable();\n    let groups = letters.chunk_by(|a, b| a == b);\n    // grupa neparne dužine ima jedno slovo bez para\n    let odd = groups.filter(|group| group.len() % 2 == 1).count();\n    odd <= 1\n}\n",
  "unpaired_set": "use std::collections::HashSet;\n\n/// Na kraju su u skupu tačno slova koja se javljaju neparan broj puta.\npub fn can_permute_palindrome(s: String) -> bool {\n    let mut unpaired = HashSet::new();\n    for letter in s.chars() {\n        // insert vraća false kad je slovo već unutra: ovo mu je par\n        if !unpaired.insert(letter) {\n            unpaired.remove(&letter);\n        }\n    }\n    // jedno slovo bez para može da stane u sredinu, dva ne mogu\n    unpaired.len() <= 1\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "sorting": 32.6,
    "unpaired_set": 108.4,
    "letter_counts": 27.4,
    "parity_mask": 15.1
   },
   {
    "n": 10,
    "sorting": 116.9,
    "unpaired_set": 477.6,
    "letter_counts": 33.3,
    "parity_mask": 17.5
   },
   {
    "n": 100,
    "sorting": 1187,
    "unpaired_set": 3364.6,
    "letter_counts": 110,
    "parity_mask": 40.6
   },
   {
    "n": 1000,
    "sorting": 9928.7,
    "unpaired_set": 28650.6,
    "letter_counts": 893.6,
    "parity_mask": 302.9
   },
   {
    "n": 5000,
    "sorting": 42678.8,
    "unpaired_set": 155116.9,
    "letter_counts": 4422.3,
    "parity_mask": 1337.6
   }
  ],
  "sorted": [
   {
    "n": 3,
    "sorting": 22.7,
    "unpaired_set": 112.6,
    "letter_counts": 35.4,
    "parity_mask": 22.4
   },
   {
    "n": 10,
    "sorting": 46.4,
    "unpaired_set": 414.2,
    "letter_counts": 39.2,
    "parity_mask": 25.3
   },
   {
    "n": 100,
    "sorting": 303,
    "unpaired_set": 2763.6,
    "letter_counts": 120.4,
    "parity_mask": 41.2
   },
   {
    "n": 1000,
    "sorting": 1307.9,
    "unpaired_set": 26836.6,
    "letter_counts": 1428.8,
    "parity_mask": 290.9
   },
   {
    "n": 5000,
    "sorting": 5570.4,
    "unpaired_set": 121470.8,
    "letter_counts": 8105.8,
    "parity_mask": 1350.3
   }
  ],
  "same": [
   {
    "n": 3,
    "sorting": 26,
    "unpaired_set": 127.2,
    "letter_counts": 34.2,
    "parity_mask": 21.6
   },
   {
    "n": 10,
    "sorting": 34.5,
    "unpaired_set": 285,
    "letter_counts": 41.1,
    "parity_mask": 23.9
   },
   {
    "n": 100,
    "sorting": 141.6,
    "unpaired_set": 2396.1,
    "letter_counts": 189.3,
    "parity_mask": 41.1
   },
   {
    "n": 1000,
    "sorting": 1114.2,
    "unpaired_set": 23535,
    "letter_counts": 1706.8,
    "parity_mask": 287.1
   },
   {
    "n": 5000,
    "sorting": 5441.4,
    "unpaired_set": 117423.7,
    "letter_counts": 8385,
    "parity_mask": 1332.5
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
     "Palindrome",
     "palindrom.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Parity",
     "parnost.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
