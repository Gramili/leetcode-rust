// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "balance": "pub fn get_hint(secret: String, guess: String) -> String {\n    // Iznad nule: cifre tajnog broja čekaju par. Ispod: cifre pokušaja.\n    let mut waiting = [0_i32; 10];\n    let (mut bulls, mut cows) = (0, 0);\n    for (a, b) in secret.bytes().zip(guess.bytes()) {\n        if a == b {\n            bulls += 1;\n            continue;\n        }\n        let hidden = &mut waiting[usize::from(a - b'0')];\n        // Minus znači da je ovu cifru pokušaj već imao ranije.\n        cows += u32::from(*hidden < 0);\n        *hidden += 1;\n\n        let tried = &mut waiting[usize::from(b - b'0')];\n        // Plus znači da ju je tajni broj već imao ranije.\n        cows += u32::from(*tried > 0);\n        *tried -= 1;\n    }\n    format!(\"{bulls}A{cows}B\")\n}\n",
  "crossing_out": "pub fn get_hint(secret: String, guess: String) -> String {\n    let mut secret = secret.into_bytes();\n    let mut guess = guess.into_bytes();\n    let (mut bulls, mut cows) = (0, 0);\n    // Pogođena mesta prvo, inače bi njihovu cifru uzeo neko drugi.\n    for (hidden, tried) in secret.iter_mut().zip(&mut guess) {\n        if hidden == tried {\n            bulls += 1;\n            // Dve različite oznake, da se precrtani ne bi uparili.\n            (*hidden, *tried) = (b'x', b'y');\n        }\n    }\n    for tried in guess {\n        if let Some(at) = secret.iter().position(|&hidden| hidden == tried) {\n            cows += 1;\n            secret[at] = b'x'; // ova cifra je potrošena\n        }\n    }\n    format!(\"{bulls}A{cows}B\")\n}\n",
  "two_tables": "pub fn get_hint(secret: String, guess: String) -> String {\n    let (mut hidden, mut tried) = ([0_u32; 10], [0_u32; 10]);\n    let mut bulls = 0;\n    for (a, b) in secret.bytes().zip(guess.bytes()) {\n        if a == b {\n            bulls += 1; // potrošene obe, pa ne ulaze u tabele\n        } else {\n            hidden[usize::from(a - b'0')] += 1;\n            tried[usize::from(b - b'0')] += 1;\n        }\n    }\n    // Cifra može da se upari najviše onoliko puta koliko je ima manje.\n    let pairs = hidden.iter().zip(&tried).map(|(a, b)| a.min(b));\n    let cows: u32 = pairs.sum();\n    format!(\"{bulls}A{cows}B\")\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 4,
    "crossing_out": 128.7,
    "two_tables": 128.6,
    "balance": 121.6,
    "count_all": 126.1,
    "sorted": 179.4
   },
   {
    "n": 10,
    "crossing_out": 198.9,
    "two_tables": 136,
    "balance": 136.3,
    "count_all": 135.5,
    "sorted": 381.4
   },
   {
    "n": 100,
    "crossing_out": 3953.6,
    "two_tables": 324.9,
    "balance": 418.3,
    "count_all": 303.4,
    "sorted": 2304.5
   },
   {
    "n": 1000,
    "crossing_out": 299491.3,
    "two_tables": 2082.2,
    "balance": 3066.7,
    "count_all": 1992.9,
    "sorted": 15259.9
   }
  ],
  "close": [
   {
    "n": 4,
    "crossing_out": 124.2,
    "two_tables": 119,
    "balance": 112.5,
    "count_all": 121.2,
    "sorted": 141
   },
   {
    "n": 10,
    "crossing_out": 185.4,
    "two_tables": 127.5,
    "balance": 120.1,
    "count_all": 136.4,
    "sorted": 298.5
   },
   {
    "n": 100,
    "crossing_out": 5951.2,
    "two_tables": 261.5,
    "balance": 248,
    "count_all": 298.4,
    "sorted": 2211.2
   },
   {
    "n": 1000,
    "crossing_out": 511321.5,
    "two_tables": 1561.4,
    "balance": 1475,
    "count_all": 1976.3,
    "sorted": 15166.9
   }
  ],
  "apart": [
   {
    "n": 4,
    "crossing_out": 118.9,
    "two_tables": 124.7,
    "balance": 117.5,
    "count_all": 119.7,
    "sorted": 148.9
   },
   {
    "n": 10,
    "crossing_out": 179.1,
    "two_tables": 135,
    "balance": 133.5,
    "count_all": 131.9,
    "sorted": 279
   },
   {
    "n": 100,
    "crossing_out": 5991,
    "two_tables": 265.1,
    "balance": 366.2,
    "count_all": 298.9,
    "sorted": 1832.1
   },
   {
    "n": 1000,
    "crossing_out": 536247.3,
    "two_tables": 1612.4,
    "balance": 2683.7,
    "count_all": 1988,
    "sorted": 12243.4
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
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "format!",
     "format.html"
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
