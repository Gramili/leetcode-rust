// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "pub fn divide(dividend: i32, divisor: i32) -> i32 {\n    // Količnik je negativan samo kad su znaci različiti.\n    let negative = (dividend < 0) != (divisor < 0);\n\n    // Dalje se radi bez znaka. U u32 staje i 2147483648.\n    let mut rest = dividend.unsigned_abs();\n    let step = divisor.unsigned_abs();\n    let mut quotient = 0_u32;\n\n    if rest >= step {\n        // Za toliko mesta delilac može ulevo, a da mu prva jedinica\n        // dođe tačno ispod prve jedinice deljenika.\n        let top = step.leading_zeros() - rest.leading_zeros();\n\n        for shift in (0..=top).rev() {\n            let chunk = step << shift;\n            // Cifra količnika je 1 ako pomeren delilac staje, inače 0.\n            if rest >= chunk {\n                rest -= chunk;\n                quotient |= 1 << shift;\n            }\n        }\n    }\n\n    if negative {\n        (quotient as i32).wrapping_neg()\n    } else {\n        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.\n        i32::try_from(quotient).unwrap_or(i32::MAX)\n    }\n}\n",
  "doubling": "pub fn divide(dividend: i32, divisor: i32) -> i32 {\n    // Količnik je negativan samo kad su znaci različiti.\n    let negative = (dividend < 0) != (divisor < 0);\n\n    // Dalje se radi bez znaka. U u32 staje i 2147483648.\n    let mut rest = dividend.unsigned_abs();\n    let step = divisor.unsigned_abs();\n    let mut quotient = 0_u32;\n\n    while rest >= step {\n        // chunk je delilac uzet times puta.\n        let (mut chunk, mut times) = (step, 1_u32);\n\n        // Da li staje i dvostruko više? Pita se oduzimanjem, jer bi\n        // chunk + chunk mogao da izađe iz opsega.\n        while rest - chunk >= chunk {\n            chunk += chunk;\n            times += times;\n        }\n\n        rest -= chunk;\n        quotient += times;\n    }\n\n    if negative {\n        (quotient as i32).wrapping_neg()\n    } else {\n        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.\n        i32::try_from(quotient).unwrap_or(i32::MAX)\n    }\n}\n",
  "recursive": "pub fn divide(dividend: i32, divisor: i32) -> i32 {\n    /// Vraća količnik i ostatak.\n    fn split(a: u32, b: u32) -> (u32, u32) {\n        // Delilac ne staje nijednom, pa je sve ostatak.\n        if a < b {\n            return (0, a);\n        }\n        // Dvostruki delilac je prevelik: ovaj staje tačno jednom.\n        // Provera je oduzimanjem, da b + b ne izađe iz opsega.\n        if a - b < b {\n            return (1, a - b);\n        }\n\n        // Isto pitanje za dvostruko veći delilac.\n        let (half, rest) = split(a, b + b);\n        // Svaki dvostruki delilac vredi kao dva obična.\n        let quotient = half + half;\n\n        // U ostatku može da bude mesta za još jedan, ali ne i za dva.\n        if rest >= b {\n            (quotient + 1, rest - b)\n        } else {\n            (quotient, rest)\n        }\n    }\n\n    let negative = (dividend < 0) != (divisor < 0);\n    // Dalje se radi bez znaka. U u32 staje i 2147483648.\n    let (a, b) = (dividend.unsigned_abs(), divisor.unsigned_abs());\n    let (quotient, _) = split(a, b);\n\n    if negative {\n        (quotient as i32).wrapping_neg()\n    } else {\n        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.\n        i32::try_from(quotient).unwrap_or(i32::MAX)\n    }\n}\n",
  "repeated_subtraction": "pub fn divide(dividend: i32, divisor: i32) -> i32 {\n    // Količnik je negativan samo kad su znaci različiti.\n    let negative = (dividend < 0) != (divisor < 0);\n\n    // Dalje se radi bez znaka. U u32 staje i 2147483648.\n    let mut rest = dividend.unsigned_abs();\n    let step = divisor.unsigned_abs();\n    let mut quotient = 0_u32;\n\n    while rest >= step {\n        rest -= step;\n        quotient += 1;\n    }\n\n    if negative {\n        (quotient as i32).wrapping_neg()\n    } else {\n        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.\n        i32::try_from(quotient).unwrap_or(i32::MAX)\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "repeated_subtraction": 11.2,
    "doubling": 10.9,
    "recursive": 15.4,
    "bit_by_bit": 13.7
   },
   {
    "n": 100,
    "repeated_subtraction": 38.8,
    "doubling": 20.5,
    "recursive": 30.2,
    "bit_by_bit": 19.6
   },
   {
    "n": 1000,
    "repeated_subtraction": 239.3,
    "doubling": 34.1,
    "recursive": 45.8,
    "bit_by_bit": 27.6
   },
   {
    "n": 10000,
    "repeated_subtraction": 2250.1,
    "doubling": 49.3,
    "recursive": 57.6,
    "bit_by_bit": 34
   },
   {
    "n": 100000,
    "repeated_subtraction": 20334.1,
    "doubling": 67,
    "recursive": 88.5,
    "bit_by_bit": 40.1
   },
   {
    "n": 1000000,
    "repeated_subtraction": null,
    "doubling": 93.4,
    "recursive": 104.4,
    "bit_by_bit": 47.4
   },
   {
    "n": 10000000,
    "repeated_subtraction": null,
    "doubling": 119.6,
    "recursive": 118.5,
    "bit_by_bit": 54
   },
   {
    "n": 100000000,
    "repeated_subtraction": null,
    "doubling": 148.3,
    "recursive": 133.2,
    "bit_by_bit": 60
   },
   {
    "n": 1000000000,
    "repeated_subtraction": null,
    "doubling": 179.6,
    "recursive": 147.9,
    "bit_by_bit": 65.1
   }
  ],
  "ones": [
   {
    "n": 10,
    "repeated_subtraction": 6.3,
    "doubling": 8.3,
    "recursive": 10.9,
    "bit_by_bit": 13.9
   },
   {
    "n": 100,
    "repeated_subtraction": 35,
    "doubling": 16.2,
    "recursive": 18.3,
    "bit_by_bit": 18.7
   },
   {
    "n": 1000,
    "repeated_subtraction": 170.6,
    "doubling": 28,
    "recursive": 25.4,
    "bit_by_bit": 25.2
   },
   {
    "n": 10000,
    "repeated_subtraction": 2475,
    "doubling": 49.7,
    "recursive": 35.7,
    "bit_by_bit": 33.1
   },
   {
    "n": 100000,
    "repeated_subtraction": 17843.8,
    "doubling": 72.4,
    "recursive": 51.2,
    "bit_by_bit": 38.4
   },
   {
    "n": 1000000,
    "repeated_subtraction": null,
    "doubling": 100,
    "recursive": 62.4,
    "bit_by_bit": 45.2
   },
   {
    "n": 10000000,
    "repeated_subtraction": null,
    "doubling": 144.3,
    "recursive": 72.8,
    "bit_by_bit": 53.2
   },
   {
    "n": 100000000,
    "repeated_subtraction": null,
    "doubling": 195.5,
    "recursive": 80.6,
    "bit_by_bit": 58.9
   },
   {
    "n": 1000000000,
    "repeated_subtraction": null,
    "doubling": 236.9,
    "recursive": 89.8,
    "bit_by_bit": 64.2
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
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
