// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_ends": "pub fn is_palindrome(s: String) -> bool {\n    // Ništa se još ne čita: ovo je samo opis niza od očišćenih znakova.\n    let letters = s\n        .bytes()\n        .filter(u8::is_ascii_alphanumeric)\n        .map(|byte| byte.to_ascii_lowercase());\n    // Jedna kopija opisa ide spreda, druga otpozadi. Filter se zato\n    // primenjuje dvaput, a poredi se celom dužinom, ne do sredine.\n    letters.clone().eq(letters.rev())\n}\n",
  "cleaned_copy": "pub fn is_palindrome(s: String) -> bool {\n    // Novi niz u koji ulaze samo slova i cifre, i to kao mala slova.\n    // Razmaci, zarezi i ostali znakovi se odmah izostavljaju.\n    let clean: Vec<u8> = s\n        .bytes()\n        .filter(u8::is_ascii_alphanumeric)\n        .map(|byte| byte.to_ascii_lowercase())\n        .collect();\n    // Isti niz pročitan unapred i unazad mora da da iste bajtove.\n    // eq staje na prvom paru koji se razlikuje.\n    clean.iter().eq(clean.iter().rev())\n}\n",
  "compact_in_place": "pub fn is_palindrome(s: String) -> bool {\n    /// Za svaki bajt: malo slovo ili cifra ako se računa, a inače nula.\n    /// Pravi se pri prevođenju, pa u programu košta samo čitanje.\n    const CLEAN: [u8; 256] = {\n        let mut table = [0; 256];\n        let mut byte = 0;\n        // U const bloku nema for petlje, pa ide while.\n        while byte < 256 {\n            let b = byte as u8;\n            if b.is_ascii_alphanumeric() {\n                table[byte] = b.to_ascii_lowercase();\n            }\n            byte += 1;\n        }\n        table\n    };\n\n    // Tekst je naš, pa njegovi bajtovi smeju da se menjaju.\n    let mut bytes = s.into_bytes();\n    // Prvih kept mesta su već očišćeni znakovi.\n    let mut kept = 0;\n    for read in 0..bytes.len() {\n        let clean = CLEAN[usize::from(bytes[read])];\n        // Upis ide uvek, a kept raste samo za slovo ili cifru. Znak koji\n        // se ne računa biće prepisan sledećim, pa nema ni if-a ni skoka.\n        bytes[kept] = clean;\n        kept += usize::from(clean != 0);\n    }\n    // Prva polovina mora da bude obrnuta druga; srednji znak nema par.\n    let (front, back) = bytes[..kept].split_at(kept / 2);\n    front.iter().eq(back.iter().rev().take(kept / 2))\n}\n",
  "two_pointers": "pub fn is_palindrome(s: String) -> bool {\n    let bytes = s.as_bytes();\n    // left gleda sleva, right zdesna. Kad se sretnu, sve je upareno.\n    let (mut left, mut right) = (0, bytes.len().saturating_sub(1));\n    while left < right {\n        if !bytes[left].is_ascii_alphanumeric() {\n            // Znak koji se ne računa: pomera se samo jedna strana.\n            left += 1;\n        } else if !bytes[right].is_ascii_alphanumeric() {\n            right -= 1;\n        } else if !bytes[left].eq_ignore_ascii_case(&bytes[right]) {\n            // Prvi par koji se razlikuje i bez obzira na veličinu slova.\n            return false;\n        } else {\n            // Par se slaže, pa se obe strane pomeraju ka sredini.\n            (left, right) = (left + 1, right - 1);\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "sentence": [
   {
    "n": 10,
    "cleaned_copy": 116.7,
    "both_ends": 100.4,
    "two_pointers": 53.4,
    "compact_in_place": 43.3
   },
   {
    "n": 100,
    "cleaned_copy": 786.7,
    "both_ends": 875,
    "two_pointers": 417.7,
    "compact_in_place": 292.7
   },
   {
    "n": 1000,
    "cleaned_copy": 6461.1,
    "both_ends": 8392.9,
    "two_pointers": 3946.5,
    "compact_in_place": 1568.3
   },
   {
    "n": 10000,
    "cleaned_copy": 59295.8,
    "both_ends": 83601.2,
    "two_pointers": 39245.4,
    "compact_in_place": 14815.9
   },
   {
    "n": 200000,
    "cleaned_copy": 1093102.5,
    "both_ends": 1666628.5,
    "two_pointers": 784785.6,
    "compact_in_place": 294776.9
   }
  ],
  "differ": [
   {
    "n": 10,
    "cleaned_copy": 111.1,
    "both_ends": 40.8,
    "two_pointers": 40.1,
    "compact_in_place": 43.9
   },
   {
    "n": 100,
    "cleaned_copy": 721.4,
    "both_ends": 242,
    "two_pointers": 225.3,
    "compact_in_place": 265
   },
   {
    "n": 1000,
    "cleaned_copy": 5316.2,
    "both_ends": 2146.8,
    "two_pointers": 2008.5,
    "compact_in_place": 1315.2
   },
   {
    "n": 10000,
    "cleaned_copy": 49080.9,
    "both_ends": 20658,
    "two_pointers": 19203.1,
    "compact_in_place": 12277.3
   },
   {
    "n": 200000,
    "cleaned_copy": 981501.6,
    "both_ends": 404780.3,
    "two_pointers": 376356.2,
    "compact_in_place": 243971.7
   }
  ],
  "symbols": [
   {
    "n": 10,
    "cleaned_copy": 72.8,
    "both_ends": 64.8,
    "two_pointers": 43.5,
    "compact_in_place": 38.6
   },
   {
    "n": 100,
    "cleaned_copy": 424.3,
    "both_ends": 537.6,
    "two_pointers": 356.2,
    "compact_in_place": 242
   },
   {
    "n": 1000,
    "cleaned_copy": 3303.4,
    "both_ends": 5135,
    "two_pointers": 3255,
    "compact_in_place": 1164.9
   },
   {
    "n": 10000,
    "cleaned_copy": 30482.1,
    "both_ends": 50873.4,
    "two_pointers": 32225.8,
    "compact_in_place": 11058
   },
   {
    "n": 200000,
    "cleaned_copy": 601356.5,
    "both_ends": 1016333,
    "two_pointers": 640003,
    "compact_in_place": 220314.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Branchless search",
     "pretraga-bez-grananja.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "is_ascii_alphanumeric",
     "is-ascii-alphanumeric.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "to_ascii_lowercase and eq_ignore_ascii_case",
     "to-ascii-lowercase-i-eq-ignore-ascii-case.html"
    ]
   ]
  ]
 ]
};
