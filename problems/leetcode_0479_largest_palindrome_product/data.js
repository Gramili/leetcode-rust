// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "/// Prolazi kroz svaki par brojeva od n cifara, od najvećih naniže.\npub fn largest_palindrome(n: i32) -> i32 {\n    fn is_palindrome(number: i64) -> bool {\n        let (mut rest, mut reversed) = (number, 0);\n        while rest > 0 {\n            reversed = reversed * 10 + rest % 10;\n            rest /= 10;\n        }\n        reversed == number\n    }\n\n    let end = 10_i64.pow(n as u32);\n    // za n = 1 je ovo 1, pa ni nula nije činilac\n    let start = end / 10;\n    let mut best = 0;\n    for a in (start..end).rev() {\n        // b do a: obrnut par daje isti proizvod\n        for b in (start..=a).rev() {\n            let product = a * b;\n            // jeftino poređenje prvo, a cifre samo kad bi proizvod pobedio\n            if product > best && is_palindrome(product) {\n                best = product;\n            }\n        }\n    }\n    // ostatak tek sada: od ostataka se ne vidi koji je broj veći\n    (best % 1337) as i32\n}\n",
  "missing_parts": "/// Za svaki palindrom rešava jednu kvadratnu jednačinu, bez delilaca.\npub fn largest_palindrome(n: i32) -> i32 {\n    if n == 1 {\n        return 9; // jedini slučaj u kom odgovor nema 2n cifara: 9 · 1\n    }\n    let base = 10_i64.pow(n as u32);\n    // (base - a)(base - b) = (base - (a + b)) · base + a · b\n    for missing in 1..base {\n        let upper = base - missing;\n        let (mut lower, mut rest) = (0, upper);\n        while rest > 0 {\n            lower = lower * 10 + rest % 10;\n            rest /= 10;\n        }\n        // a · b sme da pređe base; višak je tada otišao u gornju polovinu\n        for carry in 0.. {\n            let sum = missing + carry;\n            let product = carry * base + lower;\n            // a i b su rešenja jednačine x² - sum · x + product = 0\n            let square = sum * sum - 4 * product;\n            if square < 0 {\n                break; // dalje je samo manje\n            }\n            let root = (square as f64).sqrt() as i64;\n            if root * root == square {\n                return ((upper * base + lower) % 1337) as i32;\n            }\n        }\n    }\n    unreachable!(\"za n od 2 do 8 odgovor ima 2n cifara\")\n}\n",
  "palindromes_down": "/// Gornja polovina određuje ceo palindrom, pa se nabrajaju samo polovine.\npub fn largest_palindrome(n: i32) -> i32 {\n    if n == 1 {\n        return 9; // jedini slučaj u kom odgovor nema 2n cifara: 9 · 1\n    }\n    let end = 10_i64.pow(n as u32);\n    for upper in (end / 10..end).rev() {\n        // dopiši iste cifre obrnutim redom: 98 postaje 9889\n        let (mut palindrome, mut rest) = (upper, upper);\n        while rest > 0 {\n            palindrome = palindrome * 10 + rest % 10;\n            rest /= 10;\n        }\n        // veći od dva činioca nije ispod korena\n        let mut factor = end - 1;\n        while factor * factor >= palindrome {\n            if palindrome % factor == 0 {\n                return (palindrome % 1337) as i32;\n            }\n            factor -= 1;\n        }\n    }\n    unreachable!(\"za n od 2 do 8 odgovor ima 2n cifara\")\n}\n"
 },
 "bench": {
  "digits": [
   {
    "n": 1,
    "all_pairs": 160.9,
    "palindromes_down": 2.9,
    "missing_parts": 2.6,
    "pruned": 163.6,
    "eleven": 2.9
   },
   {
    "n": 2,
    "all_pairs": 6254.1,
    "palindromes_down": 99.9,
    "missing_parts": 51,
    "pruned": 213.8,
    "eleven": 71.2
   },
   {
    "n": 3,
    "all_pairs": 641181.3,
    "palindromes_down": 8619.5,
    "missing_parts": 776.8,
    "pruned": 73993.2,
    "eleven": 1825
   },
   {
    "n": 4,
    "all_pairs": 57166113,
    "palindromes_down": 9774,
    "missing_parts": 812.6,
    "pruned": 41602.1,
    "eleven": 2437.8
   },
   {
    "n": 5,
    "all_pairs": null,
    "palindromes_down": 232411.6,
    "missing_parts": 3438.2,
    "pruned": 20553974,
    "eleven": 44850.5
   },
   {
    "n": 6,
    "all_pairs": null,
    "palindromes_down": 2000086,
    "missing_parts": 12162.4,
    "pruned": 6273044,
    "eleven": 381719.6
   },
   {
    "n": 7,
    "all_pairs": null,
    "palindromes_down": 37835417,
    "missing_parts": 62462.1,
    "pruned": 6124649623,
    "eleven": 6938180
   },
   {
    "n": 8,
    "all_pairs": null,
    "palindromes_down": 203256049,
    "missing_parts": 163333.2,
    "pruned": 850098659,
    "eleven": 36860133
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Quadratic equation",
     "kvadratna-jednacina.html"
    ],
    [
     "Trial division",
     "probno-deljenje.html"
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
     "f64",
     "f64.html"
    ],
    [
     "pow",
     "pow.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
