// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "reverse_all": "pub fn is_palindrome(x: i32) -> bool {\n    // Minus stoji samo sa leve strane, pa negativan broj ne može da se\n    // čita isto sa obe.\n    if x < 0 {\n        return false;\n    }\n\n    // Obrnut broj ne mora da staje u i32: 1999999999 postaje 9999999991.\n    let mut reversed: i64 = 0;\n\n    // Petlja troši kopiju, jer nam x treba za poređenje na kraju.\n    let mut rest = x;\n    while rest > 0 {\n        // Poslednja cifra prelazi na kraj obrnutog broja.\n        reversed = reversed * 10 + i64::from(rest % 10);\n        rest /= 10;\n    }\n\n    // Palindrom je broj koji je jednak svom obrnutom zapisu.\n    reversed == i64::from(x)\n}\n",
  "reverse_half": "pub fn is_palindrome(mut x: i32) -> bool {\n    // Negativan broj nije palindrom zbog minusa. Broj koji se završava\n    // nulom morao bi i da počinje nulom, a to važi samo za samu nulu.\n    if x < 0 || (x % 10 == 0 && x != 0) {\n        return false;\n    }\n\n    // Obrnute cifre sa kraja. Nikad ih nema više od polovine plus jedne,\n    // pa ni i32 ne može da prekorači.\n    let mut half = 0;\n\n    // Dok je levi deo veći, sredina još nije dostignuta.\n    while x > half {\n        // Cifra sa kraja levog dela prelazi na kraj desnog.\n        half = half * 10 + x % 10;\n        x /= 10;\n    }\n\n    // Paran broj cifara: polovine su jednake. Neparan: srednja cifra je\n    // na kraju half, a ona nema para, pa je deljenje sa 10 skida.\n    x == half || x == half / 10\n}\n",
  "string_compare": "pub fn is_palindrome(x: i32) -> bool {\n    // Zapis broja sadrži samo cifre i možda minus, sve po jedan bajt,\n    // pa bajtovi daju pristup po indeksu.\n    let text = x.to_string();\n    let digits = text.as_bytes();\n\n    // Zapis broja nikad nije prazan, pa oduzimanje jedinice ne može\n    // da prekorači.\n    let (mut l, mut r) = (0, digits.len() - 1);\n\n    // Kad se pokazivači sretnu ili mimoiđu, svi parovi su provereni.\n    while l < r {\n        // Jedan različit par je dovoljan. Negativan broj ovde pada\n        // odmah, jer na početku stoji minus, a na kraju cifra.\n        if digits[l] != digits[r] {\n            return false;\n        }\n        l += 1;\n        r -= 1;\n    }\n    true\n}\n"
 },
 "bench": {
  "palindromes": [
   {
    "n": 1,
    "string_compare": 27.3,
    "reverse_all": 3.8,
    "reverse_half": 5.4
   },
   {
    "n": 2,
    "string_compare": 29,
    "reverse_all": 5.2,
    "reverse_half": 4.5
   },
   {
    "n": 3,
    "string_compare": 29.6,
    "reverse_all": 7.1,
    "reverse_half": 6.9
   },
   {
    "n": 4,
    "string_compare": 31.6,
    "reverse_all": 8.9,
    "reverse_half": 5.8
   },
   {
    "n": 5,
    "string_compare": 31.9,
    "reverse_all": 11.1,
    "reverse_half": 8.5
   },
   {
    "n": 6,
    "string_compare": 33.9,
    "reverse_all": 13.5,
    "reverse_half": 7.5
   },
   {
    "n": 7,
    "string_compare": 34.3,
    "reverse_all": 15.8,
    "reverse_half": 10
   },
   {
    "n": 8,
    "string_compare": 36.1,
    "reverse_all": 18,
    "reverse_half": 9
   },
   {
    "n": 9,
    "string_compare": 36.5,
    "reverse_all": 20.3,
    "reverse_half": 11.8
   },
   {
    "n": 10,
    "string_compare": 38.4,
    "reverse_all": 22.6,
    "reverse_half": 10.8
   }
  ],
  "random": [
   {
    "n": 1,
    "string_compare": 27.4,
    "reverse_all": 3.8,
    "reverse_half": 5.4
   },
   {
    "n": 2,
    "string_compare": 29.6,
    "reverse_all": 5.3,
    "reverse_half": 9.2
   },
   {
    "n": 3,
    "string_compare": 30,
    "reverse_all": 7,
    "reverse_half": 7.4
   },
   {
    "n": 4,
    "string_compare": 31.3,
    "reverse_all": 8.9,
    "reverse_half": 11.6
   },
   {
    "n": 5,
    "string_compare": 32,
    "reverse_all": 11.1,
    "reverse_half": 8.8
   },
   {
    "n": 6,
    "string_compare": 32.7,
    "reverse_all": 13.5,
    "reverse_half": 13.4
   },
   {
    "n": 7,
    "string_compare": 33,
    "reverse_all": 15.8,
    "reverse_half": 10.3
   },
   {
    "n": 8,
    "string_compare": 34.5,
    "reverse_all": 18,
    "reverse_half": 15.3
   },
   {
    "n": 9,
    "string_compare": 34.3,
    "reverse_all": 20.4,
    "reverse_half": 11.8
   },
   {
    "n": 10,
    "string_compare": 35.3,
    "reverse_all": 22.6,
    "reverse_half": 12.4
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
     "Palindrome",
     "palindrom.html"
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
     "Two pointers",
     "dva-pokazivaca.html"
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
    ]
   ]
  ]
 ]
};
