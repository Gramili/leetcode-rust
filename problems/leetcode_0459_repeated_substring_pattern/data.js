// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "divisors": "pub fn repeated_substring_pattern(s: String) -> bool {\n    let text = s.as_bytes();\n    let n = text.len();\n\n    // Deo mora da stane bar dvaput, pa je najduži dug n / 2.\n    (1..=n / 2)\n        // Ako len ne deli n, na kraju ostane nepotpun deo.\n        .filter(|len| n.is_multiple_of(*len))\n        // Svako slovo je jednako onom koje je len mesta dalje. To su dva\n        // isečka istog teksta: bez prvih len slova, i bez poslednjih len.\n        .any(|len| text[len..] == text[..n - len])\n}\n",
  "doubled": "pub fn repeated_substring_pattern(s: String) -> bool {\n    // U udvojenom tekstu s sigurno stoji na mestu 0 i na mestu n.\n    let doubled = s.repeat(2);\n\n    // Bez prvog i poslednjeg slova ta dva pogotka nestaju. Svaki koji\n    // ostane znači da je s jednak sebi zavrtenom za manje od n mesta.\n    // Pretraga je Two-Way, linearna i u najgorem slučaju.\n    doubled[1..doubled.len() - 1].contains(&s)\n}\n",
  "kmp": "pub fn repeated_substring_pattern(s: String) -> bool {\n    let text = s.as_bytes();\n    let n = text.len();\n\n    // border[i]: dužina najdužeg početka koji je i kraj dela text[..=i],\n    // a da to nije ceo taj deo.\n    let mut border = Vec::with_capacity(n);\n    border.push(0);\n    let mut len = 0;\n    for &letter in &text[1..] {\n        // Dok slovo ne produžava početak dužine len, probaj sledeći kraći.\n        while letter != text[len] && len > 0 {\n            len = border[len - 1];\n        }\n        if letter == text[len] {\n            len += 1;\n        }\n        border.push(len);\n    }\n\n    // len je sada granica celog teksta, a n - len njegov najmanji period.\n    // Bez uslova len > 0 bi svaki tekst bio „ponovljen“ jednom.\n    len > 0 && n.is_multiple_of(n - len)\n}\n",
  "primes": "pub fn repeated_substring_pattern(s: String) -> bool {\n    let text = s.as_bytes();\n    let n = text.len();\n\n    // Tekst pomeren za len mesta se poklapa sam sa sobom.\n    let repeats = |len: usize| text[len..] == text[..n - len];\n\n    // Deo ponovljen 6 puta je i duži deo ponovljen 2 puta, i još duži\n    // ponovljen 3 puta. Zato se probaju samo prosti brojevi delova.\n    let (mut rest, mut p) = (n, 2);\n    while p * p <= rest {\n        if rest.is_multiple_of(p) {\n            if repeats(n / p) {\n                return true;\n            }\n            // Isti činilac više puta ne donosi novu dužinu.\n            while rest.is_multiple_of(p) {\n                rest /= p;\n            }\n        }\n        p += 1;\n    }\n    // Ono što ostane veće od 1 je najveći prost činilac.\n    rest > 1 && repeats(n / rest)\n}\n"
 },
 "bench": {
  "almost": [
   {
    "n": 10,
    "divisors": 38.1,
    "doubled": 79.8,
    "kmp": 84.4,
    "primes": 35.1,
    "find_period": 139.4
   },
   {
    "n": 100,
    "divisors": 256.6,
    "doubled": 881.6,
    "kmp": 688.8,
    "primes": 81.7,
    "find_period": 988.7
   },
   {
    "n": 1000,
    "divisors": 2660.9,
    "doubled": 7928.9,
    "kmp": 6537.8,
    "primes": 172.7,
    "find_period": 9213.4
   },
   {
    "n": 9240,
    "divisors": 39116.7,
    "doubled": 72234,
    "kmp": 60151.5,
    "primes": 1435.6,
    "find_period": 84252.7
   },
   {
    "n": 10000,
    "divisors": 29422.7,
    "doubled": 78192.2,
    "kmp": 65099.3,
    "primes": 678,
    "find_period": 91169.8
   }
  ],
  "random": [
   {
    "n": 10,
    "divisors": 37.6,
    "doubled": 77.4,
    "kmp": 68.7,
    "primes": 35.1,
    "find_period": 174.6
   },
   {
    "n": 100,
    "divisors": 222.1,
    "doubled": 776.3,
    "kmp": 524.3,
    "primes": 76.3,
    "find_period": 914.1
   },
   {
    "n": 1000,
    "divisors": 2255.4,
    "doubled": 6463.6,
    "kmp": 5050.9,
    "primes": 105.3,
    "find_period": 7567.3
   },
   {
    "n": 9240,
    "divisors": 20559.9,
    "doubled": 57533.1,
    "kmp": 46310,
    "primes": 179.8,
    "find_period": 67400.2
   },
   {
    "n": 10000,
    "divisors": 22130.1,
    "doubled": 62208.1,
    "kmp": 50254.2,
    "primes": 179.6,
    "find_period": 72965.4
   }
  ],
  "repeat": [
   {
    "n": 10,
    "divisors": 29.5,
    "doubled": 90.5,
    "kmp": 77.6,
    "primes": 28.9,
    "find_period": 148.2
   },
   {
    "n": 100,
    "divisors": 86.7,
    "doubled": 966.6,
    "kmp": 560.3,
    "primes": 35.9,
    "find_period": 963
   },
   {
    "n": 1000,
    "divisors": 464.1,
    "doubled": 7564.5,
    "kmp": 4905,
    "primes": 68.3,
    "find_period": 7543.2
   },
   {
    "n": 9240,
    "divisors": 2236.3,
    "doubled": 64341.7,
    "kmp": 44189.9,
    "primes": 358.7,
    "find_period": 64339.5
   },
   {
    "n": 10000,
    "divisors": 3182.9,
    "doubled": 70546.7,
    "kmp": 47852,
    "primes": 377,
    "find_period": 71042.5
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Knuth-Morris-Pratt",
     "kmp.html"
    ],
    [
     "Trial division",
     "probno-deljenje.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "repeat",
     "repeat.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
