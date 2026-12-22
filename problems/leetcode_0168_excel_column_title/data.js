// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_up": "/// Kreće od naziva prve kolone i uvećava ga korak po korak. Svaki korak\n/// menja poslednje slovo, a Z prelazi u A i prenosi jedan ulevo.\npub fn convert_to_title(column_number: i32) -> String {\n    // slova se čuvaju obrnuto: title[0] je poslednje slovo naziva,\n    // pa novo slovo ide na kraj vektora, a ne na početak\n    let mut title = vec![b'A'];\n    for _ in 1..column_number {\n        let mut at = 0;\n        loop {\n            if at == title.len() {\n                // prenos je prošao kroz sva slova: ZZ postaje AAA, ne BAA\n                title.push(b'A');\n                break;\n            }\n            if title[at] == b'Z' {\n                // Z se vraća na A, a prenos ide na sledeće slovo ulevo\n                title[at] = b'A';\n                at += 1;\n            } else {\n                title[at] += 1;\n                break;\n            }\n        }\n    }\n    title.reverse();\n    String::from_utf8(title).unwrap()\n}\n",
  "length_first": "/// Naziva od jednog slova ima 26, od dva 26², od tri 26³... Kad se preskoče\n/// sve kraće grupe, ostatak je obična osnova 26 sa tačno toliko cifara.\npub fn convert_to_title(column_number: i32) -> String {\n    // redni broj od nule: A je 0, Z je 25, AA je 26\n    let mut rest = column_number as u64 - 1;\n    let (mut length, mut group) = (1, 26_u64);\n    // preskoči sve nazive kraće od traženog\n    while rest >= group {\n        rest -= group;\n        group *= 26;\n        length += 1;\n    }\n    // unutar grupe je A cifra 0, pa vodeća slova A nisu višak\n    let mut title = vec![b'A'; length];\n    for slot in title.iter_mut().rev() {\n        *slot = b'A' + (rest % 26) as u8;\n        rest /= 26;\n    }\n    String::from_utf8(title).unwrap()\n}\n",
  "subtract_one": "/// Cifre su od 1 do 26, a ostatak pri deljenju sa 26 je od 0 do 25. Kad se\n/// pre deljenja oduzme jedan, ostatak je tačno redni broj slova od A.\npub fn convert_to_title(column_number: i32) -> String {\n    let mut n = column_number as u32;\n    // najveći ulaz, 2^31 - 1, ima 7 slova\n    let mut title = Vec::with_capacity(7);\n    while n > 0 {\n        // poslednje slovo vredi od 1 do 26; posle oduzimanja od 0 do 25\n        n -= 1;\n        title.push(b'A' + (n % 26) as u8);\n        // ostatak broja opisuje slova levo od ovog\n        n /= 26;\n    }\n    // slova su nastala zdesna nalevo\n    title.reverse();\n    String::from_utf8(title).unwrap()\n}\n"
 },
 "bench": {
  "column": [
   {
    "n": 10,
    "count_up": 51.6,
    "length_first": 36.3,
    "subtract_one": 36.5
   },
   {
    "n": 100,
    "count_up": 240,
    "length_first": 40.8,
    "subtract_one": 39.4
   },
   {
    "n": 1000,
    "count_up": 1576.5,
    "length_first": 46.4,
    "subtract_one": 43
   },
   {
    "n": 10000,
    "count_up": 14968.6,
    "length_first": 42.6,
    "subtract_one": 41.1
   },
   {
    "n": 100000,
    "count_up": 149664.9,
    "length_first": 44.1,
    "subtract_one": 42.5
   },
   {
    "n": 1000000,
    "count_up": 1446063,
    "length_first": 47.1,
    "subtract_one": 44.7
   },
   {
    "n": 10000000,
    "count_up": 14670213,
    "length_first": 48.3,
    "subtract_one": 44.9
   },
   {
    "n": 100000000,
    "count_up": null,
    "length_first": 50.6,
    "subtract_one": 47.7
   },
   {
    "n": 1000000000,
    "count_up": null,
    "length_first": 52.4,
    "subtract_one": 49.6
   },
   {
    "n": 2147483647,
    "count_up": null,
    "length_first": 52.4,
    "subtract_one": 49.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bijective numeration",
     "bijektivni-brojni-sistem.html"
    ],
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
