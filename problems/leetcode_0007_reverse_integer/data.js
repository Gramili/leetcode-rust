// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "checked_i32": "pub fn reverse(mut x: i32) -> i32 {\n    let mut result: i32 = 0;\n\n    while x != 0 {\n        // Skini poslednju cifru. Ako je x negativno, negativna je i ona.\n        let digit = x % 10;\n        x /= 10;\n\n        // Napravi mesto za cifru, pa je dodaj. Oba koraka vraćaju None\n        // umesto pogrešnog broja ako rezultat ne staje u i32.\n        let Some(next) = result\n            .checked_mul(10)\n            .and_then(|shifted| shifted.checked_add(digit))\n        else {\n            // Obrnut broj je prevelik ili premali: po zadatku, nula.\n            return 0;\n        };\n        result = next;\n    }\n\n    // Sve cifre su prenete, i svaka međuvrednost je bila u granicama.\n    result\n}\n",
  "string_reverse": "pub fn reverse(x: i32) -> i32 {\n    // Znak ostavljamo po strani, jer bi se i minus obrnuo: \"321-\".\n    // unsigned_abs vraća u32, u koji staje i 2147483648, vrednost od\n    // i32::MIN bez znaka. Obično abs() bi za taj broj prekoračilo.\n    let text = x.unsigned_abs().to_string();\n\n    // rev ide kroz znakove od kraja, a collect od njih pravi nov tekst.\n    let reversed: String = text.chars().rev().collect();\n\n    // parse sam odbacuje vodeće nule i javlja grešku ako broj ne staje.\n    match reversed.parse::<i32>() {\n        // Sada može da se vrati i znak.\n        Ok(value) if x < 0 => -value,\n        Ok(value) => value,\n        // Ne staje u i32: zadatak za taj slučaj traži nulu.\n        Err(_) => 0,\n    }\n}\n",
  "wide_i64": "pub fn reverse(mut x: i32) -> i32 {\n    // Obrnut broj ima najviše 10 cifara, a i64 prima svaki takav broj.\n    let mut result: i64 = 0;\n\n    while x != 0 {\n        // Poslednja cifra sa x prelazi na kraj rezultata. Za negativno x\n        // je i ostatak negativan, pa znak ne traži poseban kod.\n        result = result * 10 + i64::from(x % 10);\n\n        // Deljenje zaokružuje ka nuli, pa samo skida poslednju cifru.\n        x /= 10;\n    }\n\n    // try_from uspeva samo ako vrednost staje u i32. Ako ne staje,\n    // vraćamo nulu, kako zadatak traži.\n    i32::try_from(result).unwrap_or(0)\n}\n"
 },
 "bench": {
  "positive": [
   {
    "n": 1,
    "string_reverse": 56.8,
    "wide_i64": 4,
    "checked_i32": 3.6
   },
   {
    "n": 2,
    "string_reverse": 60.2,
    "wide_i64": 6,
    "checked_i32": 6
   },
   {
    "n": 3,
    "string_reverse": 63,
    "wide_i64": 8.5,
    "checked_i32": 8.7
   },
   {
    "n": 4,
    "string_reverse": 68.8,
    "wide_i64": 11,
    "checked_i32": 12.1
   },
   {
    "n": 5,
    "string_reverse": 74.8,
    "wide_i64": 13.7,
    "checked_i32": 15.2
   },
   {
    "n": 6,
    "string_reverse": 76.1,
    "wide_i64": 16.3,
    "checked_i32": 18.3
   },
   {
    "n": 7,
    "string_reverse": 79.3,
    "wide_i64": 19.1,
    "checked_i32": 21.5
   },
   {
    "n": 8,
    "string_reverse": 90,
    "wide_i64": 21.6,
    "checked_i32": 25.4
   },
   {
    "n": 9,
    "string_reverse": 116.8,
    "wide_i64": 24.4,
    "checked_i32": 28.6
   },
   {
    "n": 10,
    "string_reverse": 134.4,
    "wide_i64": 27,
    "checked_i32": 32.4
   }
  ],
  "mixed": [
   {
    "n": 1,
    "string_reverse": 56.9,
    "wide_i64": 4,
    "checked_i32": 3.6
   },
   {
    "n": 2,
    "string_reverse": 60.8,
    "wide_i64": 6,
    "checked_i32": 6.1
   },
   {
    "n": 3,
    "string_reverse": 63.1,
    "wide_i64": 8.7,
    "checked_i32": 8.9
   },
   {
    "n": 4,
    "string_reverse": 70.3,
    "wide_i64": 11.2,
    "checked_i32": 12.3
   },
   {
    "n": 5,
    "string_reverse": 75.2,
    "wide_i64": 13.8,
    "checked_i32": 15.3
   },
   {
    "n": 6,
    "string_reverse": 77.3,
    "wide_i64": 16.4,
    "checked_i32": 18.5
   },
   {
    "n": 7,
    "string_reverse": 83.2,
    "wide_i64": 19.1,
    "checked_i32": 21.7
   },
   {
    "n": 8,
    "string_reverse": 93.2,
    "wide_i64": 21.6,
    "checked_i32": 25.5
   },
   {
    "n": 9,
    "string_reverse": 121,
    "wide_i64": 24.4,
    "checked_i32": 28.6
   },
   {
    "n": 10,
    "string_reverse": 127.3,
    "wide_i64": 27,
    "checked_i32": 32.4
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "checked_mul",
     "checked-mul.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
