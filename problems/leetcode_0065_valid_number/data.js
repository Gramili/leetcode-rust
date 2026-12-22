// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flags": "pub fn is_number(s: String) -> bool {\n    let bytes = s.as_bytes();\n\n    // digit se odnosi na tekući deo: ispred e, pa iza njega.\n    let (mut digit, mut dot, mut exponent) = (false, false, false);\n\n    for (i, &byte) in bytes.iter().enumerate() {\n        match byte {\n            b'0'..=b'9' => digit = true,\n\n            // Znak sme samo na početak teksta ili odmah iza slova e.\n            b'+' | b'-' => {\n                if i > 0 && !matches!(bytes[i - 1], b'e' | b'E') {\n                    return false;\n                }\n            }\n\n            // Tačka najviše jednom, i nikad u izložiocu.\n            b'.' => {\n                if dot || exponent {\n                    return false;\n                }\n                dot = true;\n            }\n\n            // Slovo e najviše jednom, i tek posle bar jedne cifre.\n            b'e' | b'E' => {\n                if exponent || !digit {\n                    return false;\n                }\n                exponent = true;\n                // Izložilac mora da ima svoju cifru, pa se kreće iznova.\n                digit = false;\n            }\n\n            // Svako drugo slovo.\n            _ => return false,\n        }\n    }\n\n    // Hvata \"\", \"+\", \".\", \"1e\" i \"1e-\": poslednji deo je ostao bez cifre.\n    digit\n}\n",
  "grammar": "pub fn is_number(s: String) -> bool {\n    // Najviše jedan znak sa početka. Ako ga nema, ostaje ceo tekst.\n    fn unsigned(text: &str) -> &str {\n        text.strip_prefix(['+', '-']).unwrap_or(text)\n    }\n\n    // Prazan tekst ovde prolazi, pa na to mora da pazi onaj ko poziva.\n    fn only_digits(text: &str) -> bool {\n        text.bytes().all(|byte| byte.is_ascii_digit())\n    }\n\n    // Ceo broj: znak po želji, pa bar jedna cifra.\n    fn integer(text: &str) -> bool {\n        let digits = unsigned(text);\n        !digits.is_empty() && only_digits(digits)\n    }\n\n    // Broj ispred e: ceo ili decimalan. Bez tačke je drugi deo prazan.\n    fn decimal(text: &str) -> bool {\n        let digits = unsigned(text);\n        let (whole, fraction) = digits.split_once('.').unwrap_or((digits, \"\"));\n\n        // Jedna strana tačke sme da bude prazna, ali ne obe.\n        let any = !whole.is_empty() || !fraction.is_empty();\n        any && only_digits(whole) && only_digits(fraction)\n    }\n\n    // Sve iza prvog e je izložilac, i on mora da bude ceo broj.\n    // Drugo e bi ostalo u izložiocu i tamo palo kao znak koji nije cifra.\n    match s.split_once(['e', 'E']) {\n        Some((base, power)) => decimal(base) && integer(power),\n        None => decimal(&s),\n    }\n}\n",
  "library_parse": "pub fn is_number(s: String) -> bool {\n    // Od slova je u broju dozvoljeno samo e. Bez ove provere bi prošli\n    // i \"inf\", \"infinity\" i \"nan\", jer ih parse::<f64> smatra brojevima.\n    let only_e = |byte: u8| !byte.is_ascii_alphabetic() || matches!(byte, b'e' | b'E');\n\n    // Vrednost nas ne zanima, nego samo da li je čitanje uspelo.\n    s.bytes().all(only_e) && s.parse::<f64>().is_ok()\n}\n",
  "state_table": "pub fn is_number(s: String) -> bool {\n    // Oznaka da prelaza nema, dakle da je zapis pogrešan.\n    const BAD: u8 = 8;\n\n    // Kolone: cifra, znak, tačka, slovo e, sve ostalo.\n    const NEXT: [[u8; 5]; 8] = [\n        [2, 1, 3, BAD, BAD],     // 0: početak\n        [2, BAD, 3, BAD, BAD],   // 1: pročitan znak\n        [2, BAD, 4, 5, BAD],     // 2: cifre, bez tačke\n        [4, BAD, BAD, BAD, BAD], // 3: tačka, a cifre još nema\n        [4, BAD, BAD, 5, BAD],   // 4: ima i tačku i cifru\n        [7, 6, BAD, BAD, BAD],   // 5: pročitano e\n        [7, BAD, BAD, BAD, BAD], // 6: znak izložioca\n        [7, BAD, BAD, BAD, BAD], // 7: cifre izložioca\n    ];\n\n    // Broj je ispravan samo ako se tekst završi u jednom od ovih stanja.\n    const GOOD: [u8; 3] = [2, 4, 7];\n\n    let mut state = 0;\n    for byte in s.bytes() {\n        // Koja je ovo kolona?\n        let kind = match byte {\n            b'0'..=b'9' => 0,\n            b'+' | b'-' => 1,\n            b'.' => 2,\n            b'e' | b'E' => 3,\n            _ => 4,\n        };\n\n        // Sve odluke su već u tabeli, pa je korak samo jedno čitanje.\n        state = NEXT[usize::from(state)][kind];\n        if state == BAD {\n            // Nijedan nastavak ne može da popravi početak.\n            return false;\n        }\n    }\n    GOOD.contains(&state)\n}\n"
 },
 "bench": {
  "valid": [
   {
    "n": 2,
    "library_parse": 27.8,
    "grammar": 23.9,
    "state_table": 19.6,
    "flags": 17.3
   },
   {
    "n": 4,
    "library_parse": 37.3,
    "grammar": 32.1,
    "state_table": 27.6,
    "flags": 25.7
   },
   {
    "n": 6,
    "library_parse": 46.7,
    "grammar": 38.4,
    "state_table": 33.1,
    "flags": 30
   },
   {
    "n": 10,
    "library_parse": 57,
    "grammar": 47.9,
    "state_table": 39.9,
    "flags": 33.7
   },
   {
    "n": 15,
    "library_parse": 67,
    "grammar": 59.1,
    "state_table": 49.1,
    "flags": 39
   },
   {
    "n": 20,
    "library_parse": 82.6,
    "grammar": 70.8,
    "state_table": 57.6,
    "flags": 41.6
   }
  ],
  "late": [
   {
    "n": 2,
    "library_parse": 24.1,
    "grammar": 20.1,
    "state_table": 18.3,
    "flags": 16.1
   },
   {
    "n": 4,
    "library_parse": 31.7,
    "grammar": 30.2,
    "state_table": 29.9,
    "flags": 28.5
   },
   {
    "n": 6,
    "library_parse": 38.1,
    "grammar": 37,
    "state_table": 38.6,
    "flags": 34.2
   },
   {
    "n": 10,
    "library_parse": 49.4,
    "grammar": 47.9,
    "state_table": 49.4,
    "flags": 40.9
   },
   {
    "n": 15,
    "library_parse": 59.1,
    "grammar": 60.2,
    "state_table": 57.6,
    "flags": 49.8
   },
   {
    "n": 20,
    "library_parse": 67.2,
    "grammar": 72,
    "state_table": 68,
    "flags": 52.4
   }
  ],
  "junk": [
   {
    "n": 2,
    "library_parse": 23.7,
    "grammar": 23.7,
    "state_table": 22.1,
    "flags": 18.6
   },
   {
    "n": 4,
    "library_parse": 25.6,
    "grammar": 29.2,
    "state_table": 25.9,
    "flags": 22.1
   },
   {
    "n": 6,
    "library_parse": 25.1,
    "grammar": 33,
    "state_table": 27.3,
    "flags": 23.3
   },
   {
    "n": 10,
    "library_parse": 24,
    "grammar": 37.6,
    "state_table": 27.8,
    "flags": 23.7
   },
   {
    "n": 15,
    "library_parse": 23.4,
    "grammar": 41.2,
    "state_table": 27.8,
    "flags": 23.7
   },
   {
    "n": 20,
    "library_parse": 23.3,
    "grammar": 43.8,
    "state_table": 27.9,
    "flags": 23.7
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
     "Finite automaton",
     "konacni-automat.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "f64",
     "f64.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "matches!",
     "matches.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "split_once",
     "split-once.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ]
   ]
  ]
 ]
};
