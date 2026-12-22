// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "logarithm": "pub fn my_pow(x: f64, n: i32) -> f64 {\n    // Logaritam nule ne postoji, pa se x = 0 obradi posebno.\n    if x == 0.0 {\n        return match n {\n            0 => 1.0,\n            1.. => 0.0,\n            _ => f64::INFINITY,\n        };\n    }\n\n    // Logaritam postoji samo za pozitivne, pa se znak skloni.\n    let size = (f64::from(n) * x.abs().ln()).exp();\n\n    // Negativan broj na neparan stepen ostaje negativan.\n    if x < 0.0 && n % 2 != 0 { -size } else { size }\n}\n",
  "recursive": "pub fn my_pow(x: f64, n: i32) -> f64 {\n    fn power(x: f64, n: u32) -> f64 {\n        if n == 0 {\n            return 1.0;\n        }\n        // Polovina se računa jednom, pa se kvadrira. Dva ista poziva bi\n        // poništila svu uštedu.\n        let half = power(x, n / 2);\n        let square = half * half;\n\n        // Kod neparnog izložioca je n / 2 zaokruženo naniže: fali jedan x.\n        if n % 2 == 1 { square * x } else { square }\n    }\n\n    let result = power(x, n.unsigned_abs());\n    if n < 0 { 1.0 / result } else { result }\n}\n",
  "repeated": "pub fn my_pow(x: f64, n: i32) -> f64 {\n    let mut result = 1.0;\n\n    // unsigned_abs, jer -i32::MIN ne staje u i32.\n    for _ in 0..n.unsigned_abs() {\n        result *= x;\n    }\n\n    // Negativan izložilac znači recipročnu vrednost.\n    if n < 0 { 1.0 / result } else { result }\n}\n",
  "squaring": "pub fn my_pow(x: f64, n: i32) -> f64 {\n    // Bez znaka, da bi stao i izložilac i32::MIN.\n    let mut rest = n.unsigned_abs();\n    let mut square = x;\n    let mut result = 1.0;\n\n    while rest > 0 {\n        // Najniži bit kaže da li ovaj kvadrat ulazi u proizvod. Množi se\n        // uvek, makar jedinicom: tako procesor ne mora da pogađa bitove.\n        let factor = [1.0, square][(rest & 1) as usize];\n        result *= factor;\n\n        // Sledeći bit vredi dvostruko više, pa se i stepen kvadrira.\n        square *= square;\n        rest >>= 1;\n    }\n\n    // Recipročna vrednost na kraju: zaokružuje se samo jednom.\n    if n < 0 { 1.0 / result } else { result }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "repeated": 3.4,
    "logarithm": 27.3,
    "recursive": 4.7,
    "squaring": 3.8
   },
   {
    "n": 10,
    "repeated": 11.1,
    "logarithm": 27.4,
    "recursive": 16.2,
    "squaring": 9.7
   },
   {
    "n": 100,
    "repeated": 56.7,
    "logarithm": 29.4,
    "recursive": 29.4,
    "squaring": 11.4
   },
   {
    "n": 1000,
    "repeated": 943.9,
    "logarithm": 26.7,
    "recursive": 45.5,
    "squaring": 13
   },
   {
    "n": 10000,
    "repeated": 9847,
    "logarithm": 26.7,
    "recursive": 63.5,
    "squaring": 17.8
   },
   {
    "n": 100000,
    "repeated": 99061.2,
    "logarithm": 26.7,
    "recursive": 81.8,
    "squaring": 21
   },
   {
    "n": 1000000,
    "repeated": 1037702.5,
    "logarithm": 26.6,
    "recursive": 97.1,
    "squaring": 23
   },
   {
    "n": 10000000,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 112.6,
    "squaring": 27.9
   },
   {
    "n": 100000000,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 129.3,
    "squaring": 31.8
   },
   {
    "n": 2147483647,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 153.5,
    "squaring": 35.2
   }
  ],
  "ones": [
   {
    "n": 1,
    "repeated": 3.4,
    "logarithm": 27.2,
    "recursive": 4.7,
    "squaring": 3.8
   },
   {
    "n": 10,
    "repeated": 6.6,
    "logarithm": 27.5,
    "recursive": 8.2,
    "squaring": 6
   },
   {
    "n": 100,
    "repeated": 48.4,
    "logarithm": 29.4,
    "recursive": 13.7,
    "squaring": 9.2
   },
   {
    "n": 1000,
    "repeated": 643.5,
    "logarithm": 26.6,
    "recursive": 21.4,
    "squaring": 12
   },
   {
    "n": 10000,
    "repeated": 10761.4,
    "logarithm": 26.7,
    "recursive": 43.7,
    "squaring": 15.9
   },
   {
    "n": 100000,
    "repeated": 86631.9,
    "logarithm": 26.7,
    "recursive": 54.1,
    "squaring": 18.7
   },
   {
    "n": 1000000,
    "repeated": 690704.2,
    "logarithm": 26.7,
    "recursive": 64.3,
    "squaring": 21.8
   },
   {
    "n": 10000000,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 78.3,
    "squaring": 26.3
   },
   {
    "n": 100000000,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 88.2,
    "squaring": 29.7
   },
   {
    "n": 2147483647,
    "repeated": null,
    "logarithm": 26.7,
    "recursive": 105.7,
    "squaring": 35.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Fast exponentiation",
     "brzo-stepenovanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "f64",
     "f64.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
