// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Svaki stub proba svaku boju, osim one koja bi bila treća zaredom.\npub fn num_ways(n: i32, k: i32) -> i32 {\n    /// Broj načina da se oboji još `left` stubova, kad su poslednja dva\n    /// redom boje `a` i `b`.\n    fn paint(left: i32, a: i32, b: i32, k: i32) -> i32 {\n        if left == 0 {\n            // ograda je cela: ovo je jedan ispravan raspored\n            return 1;\n        }\n        // zabranjena je samo boja koju imaju oba prethodna stuba\n        (0..k)\n            .filter(|&color| !(color == a && color == b))\n            .map(|color| paint(left - 1, b, color, k))\n            .sum()\n    }\n\n    // boja -1 ne postoji, pa prva dva stuba smeju da budu bilo koja\n    paint(n, -1, -1, k)\n}\n",
  "matrix_power": "/// Stub više je množenje istom matricom, a cela ograda je njen stepen.\npub fn num_ways(n: i32, k: i32) -> i32 {\n    type Matrix = [[i32; 2]; 2];\n\n    fn product(a: Matrix, b: Matrix) -> Matrix {\n        // polje (red, kolona) je red iz a puta kolona iz b\n        a.map(|[x, y]| [x * b[0][0] + y * b[1][0], x * b[0][1] + y * b[1][1]])\n    }\n\n    // jedan stub nema nijedan korak, a stepen kreće od jednog\n    if n == 1 {\n        return k;\n    }\n    let steps = n - 1;\n\n    // novo same = differs; novo differs = (same + differs) * (k - 1)\n    let step = [[0, 1], [k - 1, k - 1]];\n    // najviši bit broja koraka je uvek 1, i to je ovaj prvi korak\n    let mut power = step;\n    for place in (0..steps.ilog2()).rev() {\n        // dvaput više koraka\n        power = product(power, power);\n        if (steps >> place) & 1 == 1 {\n            // i još jedan\n            power = product(power, step);\n        }\n    }\n\n    // Početak je same = 0 i differs = k, pa je važna samo druga kolona.\n    k * (power[0][1] + power[1][1])\n}\n",
  "two_counters": "/// Jedan prolaz kroz ogradu, bez ikakvog niza.\npub fn num_ways(n: i32, k: i32) -> i32 {\n    // Prvi stub nema prethodnog, pa ne može da bude isti kao on.\n    let (mut same, mut differs) = (0, k);\n    for _ in 1..n {\n        // Ista boja sme samo iza stuba koji se razlikovao od svog\n        // prethodnog. Druga boja sme uvek, i njih je k - 1.\n        // Obe vrednosti nastaju iz starih, pa tek onda zamene mesta.\n        (same, differs) = (differs, (same + differs) * (k - 1));\n    }\n    same + differs\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "brute_force": 10.6,
    "two_counters": 2.6,
    "matrix_power": 2.6,
    "last_group": 2.1,
    "two_numbers": 2.9
   },
   {
    "n": 2,
    "brute_force": 26.6,
    "two_counters": 3.4,
    "matrix_power": 3.4,
    "last_group": 3.1,
    "two_numbers": 3.9
   },
   {
    "n": 5,
    "brute_force": 143,
    "two_counters": 7.6,
    "matrix_power": 10.1,
    "last_group": 7.5,
    "two_numbers": 9.2
   },
   {
    "n": 10,
    "brute_force": 1526.4,
    "two_counters": 9.3,
    "matrix_power": 13.2,
    "last_group": 10.2,
    "two_numbers": 12.3
   },
   {
    "n": 15,
    "brute_force": 13551.6,
    "two_counters": 12,
    "matrix_power": 14.9,
    "last_group": 11.1,
    "two_numbers": 12.4
   },
   {
    "n": 20,
    "brute_force": 133932,
    "two_counters": 12.9,
    "matrix_power": 16.8,
    "last_group": 13.1,
    "two_numbers": 15.9
   },
   {
    "n": 25,
    "brute_force": 1362268.5,
    "two_counters": 17.7,
    "matrix_power": 17.4,
    "last_group": 17.9,
    "two_numbers": 16.2
   },
   {
    "n": 30,
    "brute_force": null,
    "two_counters": 20.3,
    "matrix_power": 18.2,
    "last_group": 19.6,
    "two_numbers": 16.2
   },
   {
    "n": 43,
    "brute_force": null,
    "two_counters": 31.3,
    "matrix_power": 20.6,
    "last_group": 30.3,
    "two_numbers": 20.1
   }
  ],
  "same": [
   {
    "n": 1,
    "brute_force": 10.6,
    "two_counters": 2.6,
    "matrix_power": 2.6,
    "last_group": 2.1,
    "two_numbers": 2.9
   },
   {
    "n": 2,
    "brute_force": 26.3,
    "two_counters": 3.4,
    "matrix_power": 3.4,
    "last_group": 3.1,
    "two_numbers": 3.9
   },
   {
    "n": 5,
    "brute_force": 179.6,
    "two_counters": 5.5,
    "matrix_power": 8.1,
    "last_group": 5.1,
    "two_numbers": 9.3
   },
   {
    "n": 10,
    "brute_force": 2265.5,
    "two_counters": 6,
    "matrix_power": 11.3,
    "last_group": 5.2,
    "two_numbers": 12.5
   },
   {
    "n": 15,
    "brute_force": 25567.4,
    "two_counters": 12.1,
    "matrix_power": 12.8,
    "last_group": 11.2,
    "two_numbers": 12.4
   },
   {
    "n": 20,
    "brute_force": 283389,
    "two_counters": 13.5,
    "matrix_power": 15.1,
    "last_group": 12.1,
    "two_numbers": 16.2
   },
   {
    "n": 25,
    "brute_force": 3143149.6,
    "two_counters": 14,
    "matrix_power": 13.9,
    "last_group": 20.8,
    "two_numbers": 16.2
   },
   {
    "n": 30,
    "brute_force": null,
    "two_counters": 24.1,
    "matrix_power": 16.3,
    "last_group": 21.2,
    "two_numbers": 16.2
   },
   {
    "n": 43,
    "brute_force": null,
    "two_counters": 31.6,
    "matrix_power": 18.5,
    "last_group": 28.5,
    "two_numbers": 20.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Fast exponentiation",
     "brzo-stepenovanje.html"
    ],
    [
     "Matrix exponentiation",
     "stepenovanje-matrice.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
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
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ]
   ]
  ]
 ]
};
