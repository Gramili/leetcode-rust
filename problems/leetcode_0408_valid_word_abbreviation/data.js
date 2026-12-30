// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "expand": "pub fn valid_word_abbreviation(word: String, abbr: String) -> bool {\n    // Jedan znak za svako slovo reči; '?' stoji umesto preskočenog.\n    let mut pattern: Vec<u8> = Vec::with_capacity(word.len());\n    let mut rest = abbr.bytes().peekable();\n    while let Some(c) = rest.next() {\n        if !c.is_ascii_digit() {\n            pattern.push(c);\n            continue;\n        }\n        if c == b'0' {\n            // Broj ne sme da počne nulom, a ni da bude nula.\n            return false;\n        }\n        let mut hidden = usize::from(c - b'0');\n        while let Some(d) = rest.next_if(u8::is_ascii_digit) {\n            // Ogroman broj ostaje na najvećoj vrednosti, ne prelije se.\n            hidden = hidden.saturating_mul(10);\n            hidden = hidden.saturating_add(usize::from(d - b'0'));\n        }\n        // Provera ide pre upisa. Inače bi kratka skraćenica mogla da\n        // zatraži gigabajte memorije.\n        if hidden > word.len().saturating_sub(pattern.len()) {\n            return false;\n        }\n        pattern.resize(pattern.len() + hidden, b'?');\n    }\n\n    // zip staje kod kraćeg, pa dužina mora da se uporedi posebno.\n    let mut pairs = pattern.iter().zip(word.as_bytes());\n    pattern.len() == word.len() && pairs.all(|(p, w)| *p == b'?' || p == w)\n}\n",
  "two_pointers": "pub fn valid_word_abbreviation(word: String, abbr: String) -> bool {\n    let word = word.as_bytes();\n    // Koliko je slova reči potrošeno, bez broja koji se još čita.\n    let mut at = 0;\n    // Broj koji se upravo čita; nula znači da nijedan nije započet.\n    let mut skip = 0;\n\n    for c in abbr.bytes() {\n        if c.is_ascii_digit() {\n            if c == b'0' && skip == 0 {\n                // Broj bi počeo nulom. U 10 je nula dozvoljena, jer je\n                // tada skip već 1.\n                return false;\n            }\n            skip = skip * 10 + usize::from(c - b'0');\n            if skip > word.len() - at {\n                // Sledeća cifra ga samo uvećava. Izlaz odmah ujedno ne\n                // da broju da naraste preko granice tipa.\n                return false;\n            }\n        } else {\n            // Slovo zatvara broj: tek sada se skok izvrši.\n            at += skip;\n            skip = 0;\n            // get za mesto iza kraja reči daje None, pa nema panike.\n            if word.get(at) != Some(&c) {\n                return false;\n            }\n            at += 1;\n        }\n    }\n    // Broj na samom kraju nema slovo koje bi ga zatvorilo.\n    at + skip == word.len()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 3,
    "expand": 92,
    "two_pointers": 70.7,
    "runs": 86.2
   },
   {
    "n": 5,
    "expand": 105.5,
    "two_pointers": 79.5,
    "runs": 100.8
   },
   {
    "n": 10,
    "expand": 160.7,
    "two_pointers": 97,
    "runs": 135.8
   },
   {
    "n": 20,
    "expand": 225.4,
    "two_pointers": 122.1,
    "runs": 173.5
   }
  ],
  "changed": [
   {
    "n": 3,
    "expand": 97.6,
    "two_pointers": 71.7,
    "runs": 82.1
   },
   {
    "n": 5,
    "expand": 111.3,
    "two_pointers": 77.4,
    "runs": 91.2
   },
   {
    "n": 10,
    "expand": 158.5,
    "two_pointers": 86.5,
    "runs": 111.6
   },
   {
    "n": 20,
    "expand": 212.8,
    "two_pointers": 111.4,
    "runs": 138.9
   }
  ],
  "number": [
   {
    "n": 3,
    "expand": 81.6,
    "two_pointers": 55.4,
    "runs": 64.9
   },
   {
    "n": 5,
    "expand": 83.5,
    "two_pointers": 55.2,
    "runs": 64.8
   },
   {
    "n": 10,
    "expand": 90,
    "two_pointers": 57.8,
    "runs": 67.7
   },
   {
    "n": 20,
    "expand": 99.3,
    "two_pointers": 57.7,
    "runs": 67.6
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
     "Two pointers",
     "dva-pokazivaca.html"
    ],
    [
     "Wildcard matching",
     "dzokeri-u-obrascu.html"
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
     "get",
     "get.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "resize",
     "resize.html"
    ],
    [
     "saturating_mul",
     "saturating-mul.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
