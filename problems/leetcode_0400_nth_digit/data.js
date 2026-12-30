// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn find_nth_digit(n: i32) -> i32 {\n    /// Koliko cifara imaju svi brojevi od 1 do x zajedno.\n    fn digits_up_to(x: i64) -> i64 {\n        let (mut total, mut power) = (0, 1);\n        while power <= x {\n            // Svaki broj od power do x ima cifru na tom mestu.\n            total += x - power + 1;\n            power *= 10;\n        }\n        total\n    }\n\n    let n = i64::from(n);\n    // Svaki broj ima bar jednu cifru, pa je x najviše n.\n    let (mut low, mut high) = (1, n);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if digits_up_to(middle) >= n {\n            // Možda je baš ovaj, a možda neki pre njega.\n            high = middle;\n        } else {\n            low = middle + 1;\n        }\n    }\n    // Koliko je cifara napisano posle tražene.\n    let extra = digits_up_to(low) - n;\n    (low / 10_i64.pow(extra as u32) % 10) as i32\n}\n",
  "digit_groups": "pub fn find_nth_digit(n: i32) -> i32 {\n    // Grupa od devet cifara ima 8.100.000.000 cifara, pa i32 nije dovoljan.\n    let mut left = i64::from(n);\n    // Prvi broj u grupi i broj njegovih cifara.\n    let (mut first, mut length) = (1_i64, 1_i64);\n    // Brojeva sa toliko cifara ima 9 * first: 9, 90, 900...\n    while left > 9 * first * length {\n        left -= 9 * first * length;\n        first *= 10;\n        length += 1;\n    }\n    // Od nule, da deljenje pogodi i poslednju cifru svakog broja.\n    let place = left - 1;\n    let number = first + place / length;\n    let digit = place % length;\n    // Skini sve što je iza tražene cifre, pa uzmi poslednju.\n    (number / 10_i64.pow((length - 1 - digit) as u32) % 10) as i32\n}\n",
  "write_digits": "pub fn find_nth_digit(n: i32) -> i32 {\n    // Koja je tražena cifra po redu, brojeći od trenutnog broja.\n    let mut left = n as u32;\n    let mut number = 1_u32;\n    loop {\n        let length = number.ilog10() + 1;\n        if left <= length {\n            // Iza tražene cifre je u broju još length - left cifara.\n            return (number / 10_u32.pow(length - left) % 10) as i32;\n        }\n        left -= length;\n        number += 1;\n    }\n}\n"
 },
 "bench": {
  "numbers": [
   {
    "n": 10,
    "write_digits": 29.3,
    "digit_groups": 14.6,
    "binary_search": 22.7,
    "narrow": 11.8,
    "table": 17
   },
   {
    "n": 100,
    "write_digits": 128.7,
    "digit_groups": 17.3,
    "binary_search": 41.5,
    "narrow": 14.8,
    "table": 17.4
   },
   {
    "n": 1000,
    "write_digits": 786.6,
    "digit_groups": 20.3,
    "binary_search": 61.6,
    "narrow": 18,
    "table": 19.9
   },
   {
    "n": 10000,
    "write_digits": 5786,
    "digit_groups": 22.4,
    "binary_search": 86.4,
    "narrow": 19.4,
    "table": 21.3
   },
   {
    "n": 100000,
    "write_digits": 46112.6,
    "digit_groups": 24.7,
    "binary_search": 113.9,
    "narrow": 22.4,
    "table": 22.9
   },
   {
    "n": 1000000,
    "write_digits": 383335.6,
    "digit_groups": 26,
    "binary_search": 150.5,
    "narrow": 23.9,
    "table": 23.6
   },
   {
    "n": 10000000,
    "write_digits": 3276687,
    "digit_groups": 28,
    "binary_search": 188,
    "narrow": 26.5,
    "table": 24.9
   },
   {
    "n": 1000000000,
    "write_digits": null,
    "digit_groups": 31.4,
    "binary_search": 280.1,
    "narrow": 29.5,
    "table": 26.4
   },
   {
    "n": 2147483647,
    "write_digits": 540101554,
    "digit_groups": 31.8,
    "binary_search": 346.9,
    "narrow": 35.2,
    "table": 31.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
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
     "Array",
     "niz.html"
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
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "pow",
     "pow.html"
    ]
   ]
  ]
 ]
};
