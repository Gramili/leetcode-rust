// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "library_parse": "use std::num::IntErrorKind;\n\npub fn my_atoi(s: String) -> i32 {\n    // Pravilo kaže samo razmak. trim() bi skinuo i tabulator i novi red.\n    let text = s.trim_start_matches(' ');\n\n    // Najviše jedan znak. Ako ga nema, ostaje ceo tekst.\n    let unsigned = text.strip_prefix(['+', '-']).unwrap_or(text);\n\n    // Koliko cifara ima zaredom odmah posle znaka?\n    let digits = unsigned.bytes().take_while(u8::is_ascii_digit).count();\n\n    // Znak i cifre stoje jedno do drugog, pa je broj običan isečak.\n    let sign = text.len() - unsigned.len();\n    let number = &text[..sign + digits];\n\n    match number.parse::<i32>() {\n        Ok(value) => value,\n        Err(error) => match error.kind() {\n            // Broj je ispravan, ali ne staje: uzmi najbližu granicu.\n            IntErrorKind::PosOverflow => i32::MAX,\n            IntErrorKind::NegOverflow => i32::MIN,\n            // Prazan isečak ili sam znak: cifara nema, pa je odgovor 0.\n            _ => 0,\n        },\n    }\n}\n",
  "single_pass": "pub fn my_atoi(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    let mut i = 0;\n\n    // 1. Razmaci. Za indeks van teksta get vraća None, pa petlja sama\n    // staje i kad je tekst prazan ili sastavljen samo od razmaka.\n    while bytes.get(i) == Some(&b' ') {\n        i += 1;\n    }\n\n    // 2. Najviše jedan znak. Ovo je if, a ne petlja, pa drugi znak\n    // ostaje nepročitan i prekida čitanje cifara.\n    let negative = bytes.get(i) == Some(&b'-');\n    if negative || bytes.get(i) == Some(&b'+') {\n        i += 1;\n    }\n\n    // 3. Cifre, sve do prvog bajta koji nije cifra ili do kraja teksta.\n    let mut value = 0_i32;\n    while let Some(&byte @ b'0'..=b'9') = bytes.get(i) {\n        let digit = i32::from(byte - b'0');\n\n        // Pomeri dosadašnje cifre ulevo. Ako ne staje, ostaje granica.\n        value = value.saturating_mul(10);\n\n        // Negativan broj se od početka gradi oduzimanjem, jer i32::MIN\n        // nema pozitivnog para koji bi na kraju mogao da promeni znak.\n        value = if negative {\n            value.saturating_sub(digit)\n        } else {\n            value.saturating_add(digit)\n        };\n        i += 1;\n    }\n    value\n}\n",
  "state_machine": "pub fn my_atoi(s: String) -> i32 {\n    // Sve što treba znati o dosad pročitanom delu teksta.\n    enum State {\n        Start,  // samo razmaci, broj još nije počeo\n        Signed, // pročitan je znak, sledi prva cifra\n        Number, // pročitana je bar jedna cifra\n    }\n\n    // Najveća apsolutna vrednost koja sme da se pojavi: 2 na 31.\n    const LIMIT: i64 = 1 << 31;\n\n    let mut state = State::Start;\n    let mut negative = false;\n    let mut value = 0_i64;\n\n    for byte in s.bytes() {\n        // Par (stanje, znak) jednoznačno određuje sledeće stanje.\n        state = match (state, byte) {\n            // Razmaci se preskaču samo pre broja.\n            (State::Start, b' ') => State::Start,\n\n            // Znak je dozvoljen samo na početku, dakle najviše jednom.\n            (State::Start, b'+' | b'-') => {\n                negative = byte == b'-';\n                State::Signed\n            }\n\n            // Cifra je dozvoljena uvek, i posle nje se čeka nova cifra.\n            (_, b'0'..=b'9') => {\n                // Vrednost se zadrži na granici, pa ni i64 ne prekorači.\n                value = (value * 10 + i64::from(byte - b'0')).min(LIMIT);\n                State::Number\n            }\n\n            // Sve ostalo prekida čitanje, u bilo kom stanju.\n            _ => break,\n        };\n    }\n\n    // Za pozitivne je 2 na 31 za jedan preveliko, a clamp to ispravi.\n    let signed = if negative { -value } else { value };\n    signed.clamp(i64::from(i32::MIN), i64::from(i32::MAX)) as i32\n}\n"
 },
 "bench": {
  "zeros": [
   {
    "n": 10,
    "library_parse": 43.8,
    "state_machine": 37.2,
    "single_pass": 32.9
   },
   {
    "n": 30,
    "library_parse": 81.6,
    "state_machine": 69.5,
    "single_pass": 71.3
   },
   {
    "n": 100,
    "library_parse": 238.7,
    "state_machine": 170.5,
    "single_pass": 221.1
   },
   {
    "n": 300,
    "library_parse": 651.9,
    "state_machine": 424.6,
    "single_pass": 649.8
   },
   {
    "n": 1000,
    "library_parse": 2141.4,
    "state_machine": 1372.2,
    "single_pass": 2167.6
   },
   {
    "n": 3000,
    "library_parse": 6324.9,
    "state_machine": 4011.5,
    "single_pass": 6505.1
   },
   {
    "n": 10000,
    "library_parse": 21263.6,
    "state_machine": 13451.9,
    "single_pass": 21545.6
   }
  ],
  "nines": [
   {
    "n": 10,
    "library_parse": 48.3,
    "state_machine": 37.7,
    "single_pass": 34.3
   },
   {
    "n": 30,
    "library_parse": 56.5,
    "state_machine": 75.9,
    "single_pass": 89.6
   },
   {
    "n": 100,
    "library_parse": 111.6,
    "state_machine": 192.7,
    "single_pass": 256.9
   },
   {
    "n": 300,
    "library_parse": 246.5,
    "state_machine": 515,
    "single_pass": 684.2
   },
   {
    "n": 1000,
    "library_parse": 834.1,
    "state_machine": 1738.9,
    "single_pass": 2254.7
   },
   {
    "n": 3000,
    "library_parse": 2179.2,
    "state_machine": 5025.1,
    "single_pass": 6608.4
   },
   {
    "n": 10000,
    "library_parse": 7213.3,
    "state_machine": 16644.4,
    "single_pass": 21889.2
   }
  ],
  "spaces": [
   {
    "n": 10,
    "library_parse": 35.8,
    "state_machine": 41.4,
    "single_pass": 29.8
   },
   {
    "n": 30,
    "library_parse": 56.1,
    "state_machine": 77.4,
    "single_pass": 42
   },
   {
    "n": 100,
    "library_parse": 135.1,
    "state_machine": 165.9,
    "single_pass": 95.2
   },
   {
    "n": 300,
    "library_parse": 350.8,
    "state_machine": 425.5,
    "single_pass": 230.4
   },
   {
    "n": 1000,
    "library_parse": 1204.9,
    "state_machine": 1412.6,
    "single_pass": 774.7
   },
   {
    "n": 3000,
    "library_parse": 3611.2,
    "state_machine": 4250.7,
    "single_pass": 2267.2
   },
   {
    "n": 10000,
    "library_parse": 11630.5,
    "state_machine": 14155,
    "single_pass": 7740.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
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
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Finite automaton",
     "konacni-automat.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enum",
     "enum.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "saturating_mul",
     "saturating-mul.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
