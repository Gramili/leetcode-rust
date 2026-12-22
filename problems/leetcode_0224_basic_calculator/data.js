// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "innermost": "pub fn calculate(s: String) -> i32 {\n    /// Zbir bez zagrada. Pošto vrednost zagrade može da bude negativna,\n    /// ispred broja sme da stoji i više znakova zaredom: `1--2`.\n    fn flat(text: &str) -> i64 {\n        let (mut total, mut sign, mut number) = (0, 1, 0);\n        let mut after_number = false;\n        for byte in text.bytes() {\n            match byte {\n                b'0'..=b'9' => {\n                    number = number * 10 + i64::from(byte - b'0');\n                    after_number = true;\n                }\n                b'+' | b'-' => {\n                    if after_number {\n                        // Broj je pročitan do kraja, pa ide u zbir.\n                        total += sign * number;\n                        (sign, number, after_number) = (1, 0, false);\n                    }\n                    if byte == b'-' {\n                        // Dva minusa zaredom se ponište.\n                        sign = -sign;\n                    }\n                }\n                _ => {} // razmak\n            }\n        }\n        total + sign * number\n    }\n\n    let mut text = s;\n    // Prva zatvorena zagrada zatvara poslednju otvorenu pre sebe, i\n    // između njih nema drugih zagrada.\n    while let Some(close) = text.find(')') {\n        let open = text[..close].rfind('(').expect(\"par zagrade\");\n        let value = flat(&text[open + 1..close]);\n        // Sve iza zagrade se pomera ulevo; to je cena ovog rešenja.\n        text.replace_range(open..=close, &value.to_string());\n    }\n    flat(&text) as i32\n}\n",
  "recursive": "use std::str::Bytes;\n\npub fn calculate(s: String) -> i32 {\n    /// Sabira do zatvorene zagrade ili do kraja teksta. Čitač je\n    /// zajednički, pa pozivalac nastavlja tačno iza zagrade.\n    fn sum(text: &mut Bytes) -> i64 {\n        let (mut total, mut sign, mut number) = (0, 1, 0);\n        while let Some(byte) = text.next() {\n            match byte {\n                b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),\n                b'+' | b'-' => {\n                    // Operator završava broj ispred sebe.\n                    total += sign * number;\n                    number = 0;\n                    sign = if byte == b'-' { -1 } else { 1 };\n                }\n                // Cela zagrada vredi kao jedan broj.\n                b'(' => number = sum(text),\n                b')' => break,\n                _ => {} // razmak\n            }\n        }\n        // Iza poslednjeg broja nema operatora koji bi ga dodao.\n        total + sign * number\n    }\n\n    sum(&mut s.bytes()) as i32\n}\n",
  "signs": "pub fn calculate(s: String) -> i32 {\n    // Znak je `true` kad je minus. `outer` je ukupan znak oko zagrade u\n    // kojoj se čita; oko celog izraza je plus.\n    let (mut outer, mut minus) = (false, false);\n    // Isti taj znak za sve zagrade oko nje, najbliža je na vrhu.\n    let mut waiting: Vec<bool> = Vec::new();\n    // i64, jer otvaranje menja redosled sabiranja: usput zbir može da\n    // izađe iz i32 i kad konačna vrednost staje.\n    let (mut total, mut number) = (0_i64, 0_i64);\n\n    for byte in s.bytes() {\n        match byte {\n            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),\n            b'+' | b'-' => {\n                // Operator završava broj ispred sebe.\n                total += if minus { -number } else { number };\n                number = 0;\n                // Plus zadržava znak oko zagrade, a minus ga obrće.\n                minus = outer ^ (byte == b'-');\n            }\n            b'(' => {\n                // Znak ispred zagrade važi za sve u njoj.\n                waiting.push(outer);\n                outer = minus;\n            }\n            b')' => outer = waiting.pop().expect(\"par zagrade\"),\n            _ => {} // razmak\n        }\n    }\n    // Iza poslednjeg broja nema operatora koji bi ga dodao.\n    (total + if minus { -number } else { number }) as i32\n}\n",
  "stack_sum": "pub fn calculate(s: String) -> i32 {\n    // Za svaku otvorenu zagradu: zbir ispred nje i znak uz nju.\n    let mut outside: Vec<(i64, i64)> = Vec::new();\n    let (mut total, mut sign, mut number) = (0, 1, 0);\n\n    for byte in s.bytes() {\n        match byte {\n            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),\n            b'+' | b'-' => {\n                // Operator završava broj ispred sebe.\n                total += sign * number;\n                number = 0;\n                sign = if byte == b'-' { -1 } else { 1 };\n            }\n            b'(' => {\n                // U zagradi počinje nov zbir, od nule.\n                outside.push((total, sign));\n                (total, sign) = (0, 1);\n            }\n            b')' => {\n                // Cela zagrada od sada vredi kao jedan broj.\n                number = total + sign * number;\n                (total, sign) = outside.pop().expect(\"par zagrade\");\n            }\n            _ => {} // razmak\n        }\n    }\n    // Iza poslednjeg broja nema operatora koji bi ga dodao.\n    (total + sign * number) as i32\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "innermost": 58.7,
    "recursive": 26.2,
    "stack_sum": 35.5,
    "signs": 34.2
   },
   {
    "n": 100,
    "innermost": 727.2,
    "recursive": 201.6,
    "stack_sum": 246.2,
    "signs": 231.2
   },
   {
    "n": 1000,
    "innermost": 8536.4,
    "recursive": 1925.3,
    "stack_sum": 2025.6,
    "signs": 1885.1
   },
   {
    "n": 10000,
    "innermost": 199669.2,
    "recursive": 19167.3,
    "stack_sum": 19634.3,
    "signs": 18805.8
   },
   {
    "n": 100000,
    "innermost": null,
    "recursive": 188947.7,
    "stack_sum": 192860,
    "signs": 184656.4
   },
   {
    "n": 300000,
    "innermost": null,
    "recursive": 559688.8,
    "stack_sum": 578110.3,
    "signs": 552445.7
   }
  ],
  "flat": [
   {
    "n": 10,
    "innermost": 31,
    "recursive": 21.4,
    "stack_sum": 20,
    "signs": 19.8
   },
   {
    "n": 100,
    "innermost": 195.6,
    "recursive": 133.2,
    "stack_sum": 125.1,
    "signs": 126.4
   },
   {
    "n": 1000,
    "innermost": 1800.7,
    "recursive": 1256.6,
    "stack_sum": 1143.7,
    "signs": 1179.3
   },
   {
    "n": 10000,
    "innermost": 17838.2,
    "recursive": 12300.1,
    "stack_sum": 11362.7,
    "signs": 11506.4
   },
   {
    "n": 100000,
    "innermost": null,
    "recursive": 116091.2,
    "stack_sum": 108850,
    "signs": 110459.2
   },
   {
    "n": 300000,
    "innermost": null,
    "recursive": 342322.1,
    "stack_sum": 324916.4,
    "signs": 328709.7
   }
  ],
  "deep": [
   {
    "n": 10,
    "innermost": 150.7,
    "recursive": 42.7,
    "stack_sum": 60.9,
    "signs": 59.3
   },
   {
    "n": 100,
    "innermost": 1937,
    "recursive": 217,
    "stack_sum": 353.1,
    "signs": 295.4
   },
   {
    "n": 1000,
    "innermost": 32733.5,
    "recursive": 1919,
    "stack_sum": 2171.1,
    "signs": 1907.6
   },
   {
    "n": 10000,
    "innermost": 1104603,
    "recursive": 19834.5,
    "stack_sum": 19965.9,
    "signs": 16831.2
   },
   {
    "n": 100000,
    "innermost": null,
    "recursive": 220047.1,
    "stack_sum": 194753.8,
    "signs": 160963.4
   },
   {
    "n": 300000,
    "innermost": null,
    "recursive": 692076.4,
    "stack_sum": 745499.7,
    "signs": 483691.1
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
     "Stack",
     "stek.html"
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
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
