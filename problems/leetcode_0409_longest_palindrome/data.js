// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letter_counts": "pub fn longest_palindrome(s: String) -> i32 {\n    // Od 'A' do 'z' ima 58 kodova. Šest između 'Z' i 'a' ostaje prazno.\n    let mut count = [0_i32; 58];\n    for letter in s.bytes() {\n        count[usize::from(letter - b'A')] += 1;\n    }\n    // Neparan broj daje sve osim jednog: 5 puta isto slovo su dva para.\n    let paired: i32 = count.iter().map(|times| times / 2 * 2).sum();\n    // Ako je išta ostalo bez para, jedno takvo slovo ide u sredinu.\n    let has_middle = paired < s.len() as i32;\n    paired + i32::from(has_middle)\n}\n",
  "parity_mask": "pub fn longest_palindrome(s: String) -> i32 {\n    // Bit slova je 1 dok se ono javilo neparan broj puta.\n    let mut odd = 0_u64;\n    for letter in s.bytes() {\n        // 'A' je bit 0, a 'z' bit 57, pa 32 bita ne bi bila dovoljna.\n        odd ^= 1 << (letter - b'A');\n    }\n    // Svako neparno slovo ima jedno bez para. Od svih njih se zadrži\n    // jedno, za sredinu. Kad ih nema, nema ni šta da se izbaci.\n    let left_out = odd.count_ones().saturating_sub(1);\n    s.len() as i32 - left_out as i32\n}\n",
  "waiting_set": "use std::collections::HashSet;\n\npub fn longest_palindrome(s: String) -> i32 {\n    // Slova koja su se do sada javila neparan broj puta.\n    let mut waiting = HashSet::new();\n    let mut length = 0;\n    for letter in s.chars() {\n        // remove vraća true samo ako je slovo čekalo.\n        if waiting.remove(&letter) {\n            // Par: jedno slovo levo, drugo desno od sredine.\n            length += 2;\n        } else {\n            waiting.insert(letter);\n        }\n    }\n    // Sredina prima jedno slovo bez para, ma koliko ih čekalo.\n    length + i32::from(!waiting.is_empty())\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "waiting_set": 114.6,
    "letter_counts": 44.5,
    "parity_mask": 26.9,
    "waiting_list": 55.1,
    "sorting": 44.9
   },
   {
    "n": 10,
    "waiting_set": 479.6,
    "letter_counts": 53.3,
    "parity_mask": 30.6,
    "waiting_list": 110.4,
    "sorting": 139
   },
   {
    "n": 100,
    "waiting_set": 3532.3,
    "letter_counts": 143,
    "parity_mask": 53,
    "waiting_list": 1790.8,
    "sorting": 1535
   },
   {
    "n": 1000,
    "waiting_set": 26010.8,
    "letter_counts": 1080.4,
    "parity_mask": 360.7,
    "waiting_list": 20001.2,
    "sorting": 15705.5
   },
   {
    "n": 2000,
    "waiting_set": 51211.4,
    "letter_counts": 2115.9,
    "parity_mask": 685.8,
    "waiting_list": 42361.5,
    "sorting": 28267.2
   }
  ],
  "sorted": [
   {
    "n": 3,
    "waiting_set": 126.5,
    "letter_counts": 52.6,
    "parity_mask": 35.8,
    "waiting_list": 54.9,
    "sorting": 34
   },
   {
    "n": 10,
    "waiting_set": 472.8,
    "letter_counts": 52.3,
    "parity_mask": 30.5,
    "waiting_list": 105.8,
    "sorting": 55.3
   },
   {
    "n": 100,
    "waiting_set": 3014.1,
    "letter_counts": 143.5,
    "parity_mask": 52.4,
    "waiting_list": 1397.7,
    "sorting": 478
   },
   {
    "n": 1000,
    "waiting_set": 20308.5,
    "letter_counts": 1490.9,
    "parity_mask": 361.8,
    "waiting_list": 10449.1,
    "sorting": 1974.4
   },
   {
    "n": 2000,
    "waiting_set": 39466.1,
    "letter_counts": 3321.6,
    "parity_mask": 689.3,
    "waiting_list": 20441.9,
    "sorting": 3428.3
   }
  ],
  "same": [
   {
    "n": 3,
    "waiting_set": 117.1,
    "letter_counts": 47.8,
    "parity_mask": 27.7,
    "waiting_list": 54.3,
    "sorting": 30.3
   },
   {
    "n": 10,
    "waiting_set": 255.8,
    "letter_counts": 56.3,
    "parity_mask": 30.6,
    "waiting_list": 63.8,
    "sorting": 41.5
   },
   {
    "n": 100,
    "waiting_set": 2030.7,
    "letter_counts": 227.6,
    "parity_mask": 52.9,
    "waiting_list": 204.6,
    "sorting": 171.6
   },
   {
    "n": 1000,
    "waiting_set": 19830.1,
    "letter_counts": 2004.1,
    "parity_mask": 359.5,
    "waiting_list": 1588.2,
    "sorting": 1312.4
   },
   {
    "n": 2000,
    "waiting_set": 39721,
    "letter_counts": 3968.4,
    "parity_mask": 684.3,
    "waiting_list": 2292.9,
    "sorting": 2571.4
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
     "Greedy",
     "pohlepni-izbor.html"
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
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
