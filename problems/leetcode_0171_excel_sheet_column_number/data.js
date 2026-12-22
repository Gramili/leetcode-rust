// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "horner": "/// Posle svakog slova `n` je redni broj kolone čiji je naziv sve dotle\n/// pročitano. Za \"AZB\" to su redom kolone A (1), AZ (52) i AZB (1354).\npub fn title_to_number(column_title: String) -> i32 {\n    let mut n = 0;\n    for letter in column_title.bytes() {\n        // A je 1, a ne 0: cifre ovog zapisa idu od 1 do 26\n        let digit = i32::from(letter - b'A') + 1;\n        // sva ranija slova se pomeraju za jedno mesto ulevo, pa vrede\n        // 26 puta više, a novo slovo dolazi na mesto jedinica\n        n = n * 26 + digit;\n    }\n    n\n}\n",
  "place_weights": "/// Sabira doprinose pojedinačnih slova. Poslednje slovo je na mestu\n/// težine 1, a svako sledeće ulevo na mestu 26 puta težem.\npub fn title_to_number(column_title: String) -> i32 {\n    let mut sum = 0_i64;\n    // i64, jer se posle sedmog slova izračuna i 26^7, oko 8 milijardi,\n    // iako nijedno slovo tu težinu ne koristi\n    let mut weight = 1_i64;\n    for letter in column_title.bytes().rev() {\n        // A je 1, a ne 0\n        let digit = i64::from(letter - b'A') + 1;\n        sum += digit * weight;\n        weight *= 26;\n    }\n    // zadatak garantuje da konačan zbir staje u i32\n    sum as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "horner": 7.67,
    "place_weights": 7.37
   },
   {
    "n": 2,
    "horner": 8.63,
    "place_weights": 8.8
   },
   {
    "n": 3,
    "horner": 10.15,
    "place_weights": 9.83
   },
   {
    "n": 4,
    "horner": 10.51,
    "place_weights": 12.2
   },
   {
    "n": 5,
    "horner": 11.78,
    "place_weights": 12.43
   },
   {
    "n": 6,
    "horner": 12.84,
    "place_weights": 14.52
   },
   {
    "n": 7,
    "horner": 13.88,
    "place_weights": 14.51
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
