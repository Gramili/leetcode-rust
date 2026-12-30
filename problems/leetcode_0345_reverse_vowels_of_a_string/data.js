// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "masks": "/// Vreme O(n), dodatna memorija O(1): dva broja od po 64 bita.\npub fn reverse_vowels(s: String) -> String {\n    /// Za svaki bajt: da li je samoglasnik, malo ili veliko slovo. Tabela\n    /// se pravi pri prevođenju, pa u programu košta samo čitanje.\n    const VOWEL: [bool; 256] = {\n        let mut table = [false; 256];\n        let vowels = b\"aeiouAEIOU\";\n        let mut i = 0;\n        // U const bloku nema for petlje, pa ide while.\n        while i < vowels.len() {\n            table[vowels[i] as usize] = true;\n            i += 1;\n        }\n        table\n    };\n\n    /// Maska jednog bloka: bit k je 1 kad je k-ti znak samoglasnik.\n    fn mask(bytes: &[u8], block: usize) -> u64 {\n        let start = 64 * block;\n        let end = bytes.len().min(start + 64);\n        // Od kraja bloka, pa prvi znak na kraju završi u najnižem bitu.\n        let marks = bytes[start..end].iter().rev();\n        marks.fold(0, |m, &b| (m << 1) | u64::from(VOWEL[usize::from(b)]))\n    }\n\n    let mut bytes = s.into_bytes();\n    // Levi blok ide od početka, desni od kraja. Svaki ima svoju masku.\n    let (mut i, mut j) = (0, bytes.len().saturating_sub(1) / 64);\n    let (mut front, mut back) = (mask(&bytes, i), mask(&bytes, j));\n    loop {\n        // Potrošena maska: pređi na sledeći blok sa te strane.\n        while front == 0 && i < j {\n            i += 1;\n            front = mask(&bytes, i);\n        }\n        while back == 0 && i < j {\n            j -= 1;\n            back = mask(&bytes, j);\n        }\n        if front == 0 || back == 0 {\n            break;\n        }\n        // Najniži bit je prvi samoglasnik sleva, najviši prvi zdesna.\n        let left = 64 * i + front.trailing_zeros() as usize;\n        let right = 64 * j + 63 - back.leading_zeros() as usize;\n        if left >= right {\n            // Strane su se srele, pa su svi parovi već zamenjeni.\n            break;\n        }\n        bytes.swap(left, right);\n        // Obriši iskorišćene bitove; ostali znakovi se ne čitaju ponovo.\n        front &= front - 1;\n        back ^= 1 << (right % 64);\n    }\n    String::from_utf8(bytes).expect(\"menjani su samo ASCII znakovi\")\n}\n",
  "two_pointers": "/// Vreme O(n), dodatna memorija O(1): menja se bafer dobijenog teksta.\npub fn reverse_vowels(s: String) -> String {\n    /// Za svaki bajt: da li je samoglasnik, malo ili veliko slovo. Tabela\n    /// se pravi pri prevođenju, pa u programu košta samo čitanje.\n    const VOWEL: [bool; 256] = {\n        let mut table = [false; 256];\n        let vowels = b\"aeiouAEIOU\";\n        let mut i = 0;\n        // U const bloku nema for petlje, pa ide while.\n        while i < vowels.len() {\n            table[vowels[i] as usize] = true;\n            i += 1;\n        }\n        table\n    };\n\n    let is_vowel = |byte: u8| VOWEL[usize::from(byte)];\n    let mut bytes = s.into_bytes();\n    // Nije pregledano ono od left do right, a right sam nije uključen.\n    let (mut left, mut right) = (0, bytes.len());\n    while left < right {\n        if !is_vowel(bytes[left]) {\n            // Ovaj znak ostaje gde jeste, pomera se samo leva strana.\n            left += 1;\n        } else if !is_vowel(bytes[right - 1]) {\n            right -= 1;\n        } else {\n            // Oba stoje na samoglasniku: zameni ih, pa obe strane dalje.\n            right -= 1;\n            bytes.swap(left, right);\n            left += 1;\n        }\n    }\n    String::from_utf8(bytes).expect(\"menjani su samo ASCII znakovi\")\n}\n",
  "vowel_list": "/// Vreme O(n), dodatna memorija O(n).\npub fn reverse_vowels(s: String) -> String {\n    /// Za svaki bajt: da li je samoglasnik, malo ili veliko slovo. Tabela\n    /// se pravi pri prevođenju, pa u programu košta samo čitanje.\n    const VOWEL: [bool; 256] = {\n        let mut table = [false; 256];\n        let vowels = b\"aeiouAEIOU\";\n        let mut i = 0;\n        // U const bloku nema for petlje, pa ide while.\n        while i < vowels.len() {\n            table[vowels[i] as usize] = true;\n            i += 1;\n        }\n        table\n    };\n\n    let is_vowel = |byte: u8| VOWEL[usize::from(byte)];\n    let mut bytes = s.into_bytes();\n    // Svi samoglasnici redom kojim stoje u tekstu.\n    let mut found: Vec<u8> = bytes.iter().copied().filter(|&b| is_vowel(b)).collect();\n    for byte in &mut bytes {\n        if is_vowel(*byte) {\n            // Sa kraja spiska: prvo mesto dobija poslednji samoglasnik.\n            *byte = found.pop().expect(\"mesta ima koliko i samoglasnika\");\n        }\n    }\n    String::from_utf8(bytes).expect(\"menjani su samo ASCII znakovi\")\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 10,
    "vowel_list": 127.3,
    "two_pointers": 75.2,
    "masks": 59.4
   },
   {
    "n": 100,
    "vowel_list": 904.5,
    "two_pointers": 462,
    "masks": 225.1
   },
   {
    "n": 1000,
    "vowel_list": 7719.9,
    "two_pointers": 4216.4,
    "masks": 1582.3
   },
   {
    "n": 10000,
    "vowel_list": 73401.9,
    "two_pointers": 41446.7,
    "masks": 14884.4
   },
   {
    "n": 100000,
    "vowel_list": 734310,
    "two_pointers": 425172.8,
    "masks": 156318.7
   },
   {
    "n": 300000,
    "vowel_list": 2188369,
    "two_pointers": 1267050.5,
    "masks": 446744.8
   }
  ],
  "rare": [
   {
    "n": 10,
    "vowel_list": 51.5,
    "two_pointers": 41.7,
    "masks": 52.3
   },
   {
    "n": 100,
    "vowel_list": 199.4,
    "two_pointers": 159.3,
    "masks": 145.1
   },
   {
    "n": 1000,
    "vowel_list": 1536.6,
    "two_pointers": 1376.9,
    "masks": 985.9
   },
   {
    "n": 10000,
    "vowel_list": 14712.6,
    "two_pointers": 13501.8,
    "masks": 8951.2
   },
   {
    "n": 100000,
    "vowel_list": 145005.8,
    "two_pointers": 136006.9,
    "masks": 89416.7
   },
   {
    "n": 300000,
    "vowel_list": 433909.4,
    "two_pointers": 411261.1,
    "masks": 268438.1
   }
  ],
  "all": [
   {
    "n": 10,
    "vowel_list": 112.9,
    "two_pointers": 49.3,
    "masks": 74.5
   },
   {
    "n": 100,
    "vowel_list": 540.1,
    "two_pointers": 140.2,
    "masks": 335.2
   },
   {
    "n": 1000,
    "vowel_list": 3260,
    "two_pointers": 1049.2,
    "masks": 2679.8
   },
   {
    "n": 10000,
    "vowel_list": 27041.2,
    "two_pointers": 9922.3,
    "masks": 25655.4
   },
   {
    "n": 100000,
    "vowel_list": 264275.2,
    "two_pointers": 98895.4,
    "masks": 256470.8
   },
   {
    "n": 300000,
    "vowel_list": 910280.6,
    "two_pointers": 299938.8,
    "masks": 769392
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Bitmask",
     "bitmaska.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
