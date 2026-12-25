// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_length": "/// Dužina zapisa kaže koji stepen bi to morao da bude.\npub fn is_power_of_three(n: i32) -> bool {\n    // POWERS[k] je stepen trojke od 2^k do 2^(k + 1) - 1, ili 0 kad ga nema\n    const POWERS: [i32; 31] = {\n        let mut table = [0; 31];\n        let mut power = 1_i32;\n        loop {\n            table[power.ilog2() as usize] = power;\n            // puni se pri prevođenju; staje kad sledeći izađe iz i32\n            match power.checked_mul(3) {\n                Some(next) => power = next,\n                None => break table,\n            }\n        }\n    };\n    // pozitivan broj nikad nije 0, pa prazno mesto ne može da prođe\n    n > 0 && POWERS[n.ilog2() as usize] == n\n}\n",
  "divides": "/// Jedno deljenje, isto za svaki broj.\npub fn is_power_of_three(n: i32) -> bool {\n    // 3^19 = 1.162.261.467, najveći stepen trojke koji staje u i32\n    const LARGEST: i32 = 3_i32.pow(19);\n    // u proizvodu od 19 trojki nema drugog prostog činioca, pa ga deli\n    // samo broj koji je i sam proizvod trojki\n    n > 0 && LARGEST % n == 0\n}\n",
  "dividing": "/// Skida činioce 3 jedan po jedan i gleda šta je ostalo.\npub fn is_power_of_three(n: i32) -> bool {\n    // nula je deljiva i posle svakog deljenja, pa petlja ne bi stala\n    if n <= 0 {\n        return false;\n    }\n    let mut rest = n;\n    while rest % 3 == 0 {\n        rest /= 3;\n    }\n    // ostao je činilac bez trojki; kod stepena trojke je to samo 1\n    rest == 1\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "dividing": 3.25,
    "divides": 8.26,
    "by_length": 3.78,
    "listed": 5.93,
    "log10": 41.36
   },
   {
    "n": 2,
    "dividing": 4.44,
    "divides": 8.14,
    "by_length": 3.78,
    "listed": 5.86,
    "log10": 38.64
   },
   {
    "n": 4,
    "dividing": 7.18,
    "divides": 8.02,
    "by_length": 3.8,
    "listed": 5.96,
    "log10": 38.58
   },
   {
    "n": 8,
    "dividing": 12.47,
    "divides": 7.48,
    "by_length": 3.79,
    "listed": 6.22,
    "log10": 38.61
   },
   {
    "n": 12,
    "dividing": 17.75,
    "divides": 7.48,
    "by_length": 3.8,
    "listed": 6.25,
    "log10": 37
   },
   {
    "n": 16,
    "dividing": 23.01,
    "divides": 7.49,
    "by_length": 3.79,
    "listed": 6.39,
    "log10": 38.59
   },
   {
    "n": 18,
    "dividing": 25.48,
    "divides": 7.48,
    "by_length": 3.79,
    "listed": 6.62,
    "log10": 39.5
   }
  ],
  "mixed": [
   {
    "n": 1,
    "dividing": 6.15,
    "divides": 8,
    "by_length": 3.79,
    "listed": 5.86,
    "log10": 33.59
   },
   {
    "n": 2,
    "dividing": 8.09,
    "divides": 7.96,
    "by_length": 3.78,
    "listed": 5.86,
    "log10": 35.52
   },
   {
    "n": 4,
    "dividing": 10.59,
    "divides": 7.98,
    "by_length": 3.78,
    "listed": 7.18,
    "log10": 37.55
   },
   {
    "n": 8,
    "dividing": 14,
    "divides": 7.84,
    "by_length": 3.79,
    "listed": 9.92,
    "log10": 37.6
   },
   {
    "n": 12,
    "dividing": 16.92,
    "divides": 7.73,
    "by_length": 3.78,
    "listed": 10.6,
    "log10": 38.79
   },
   {
    "n": 16,
    "dividing": 19.99,
    "divides": 7.67,
    "by_length": 3.82,
    "listed": 11.71,
    "log10": 38.69
   },
   {
    "n": 18,
    "dividing": 21.37,
    "divides": 7.82,
    "by_length": 3.79,
    "listed": 12.5,
    "log10": 38.75
   }
  ],
  "random": [
   {
    "n": 1,
    "dividing": 5.04,
    "divides": 7.74,
    "by_length": 3.78,
    "listed": 5.03,
    "log10": 29.12
   },
   {
    "n": 2,
    "dividing": 5.79,
    "divides": 8.09,
    "by_length": 3.79,
    "listed": 4.96,
    "log10": 34.15
   },
   {
    "n": 4,
    "dividing": 6.14,
    "divides": 8.03,
    "by_length": 3.94,
    "listed": 5.46,
    "log10": 36.29
   },
   {
    "n": 8,
    "dividing": 6.17,
    "divides": 7.66,
    "by_length": 3.79,
    "listed": 5.36,
    "log10": 36.16
   },
   {
    "n": 12,
    "dividing": 6.17,
    "divides": 7.48,
    "by_length": 3.83,
    "listed": 4.39,
    "log10": 36.14
   },
   {
    "n": 16,
    "dividing": 6.17,
    "divides": 7.48,
    "by_length": 3.79,
    "listed": 5.92,
    "log10": 36.27
   },
   {
    "n": 18,
    "dividing": 6.18,
    "divides": 7.56,
    "by_length": 3.78,
    "listed": 5.65,
    "log10": 36.21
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
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "checked_mul",
     "checked-mul.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ]
   ]
  ]
 ]
};
