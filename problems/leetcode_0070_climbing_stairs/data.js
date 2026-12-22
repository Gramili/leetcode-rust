// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "matrix_power": "pub fn climb_stairs(n: i32) -> i32 {\n    // Matrica [[1, 1], [1, 0]] na k-ti stepen ima u sebi Fibonačijeve\n    // brojeve [[F(k+1), F(k)], [F(k), F(k-1)]]. Treći se dobija iz prva\n    // dva, pa je za ceo stepen matrice dovoljno pamtiti low i high.\n    let (mut low, mut high) = (0, 1); // F(0) i F(1)\n\n    // Bitovi broja n od najvišeg. Posle svakog kruga je k broj koji čine\n    // do tada pročitani bitovi.\n    for place in (0..=n.ilog2()).rev() {\n        // Kvadrat matrice: k postaje 2k.\n        let double = low * (2 * high - low);\n        let double_next = low * low + high * high;\n\n        (low, high) = if n >> place & 1 == 1 {\n            // Još jedno množenje polaznom matricom: 2k postaje 2k + 1.\n            (double_next, double + double_next)\n        } else {\n            (double, double_next)\n        };\n    }\n\n    // Broj načina za n stepenika je F(n + 1).\n    high\n}\n",
  "memo": "pub fn climb_stairs(n: i32) -> i32 {\n    // known[i] je broj načina za i stepenika. Nula znači „još ne znam“,\n    // i to je bezbedno jer pravi odgovor nikad nije nula.\n    fn ways(i: usize, known: &mut [i32]) -> i32 {\n        // Drugi put se isto pitanje samo pročita.\n        if known[i] != 0 {\n            return known[i];\n        }\n        // Dok se ovo računa, popune se i svi manji stepenici.\n        let total = ways(i - 1, known) + ways(i - 2, known);\n        known[i] = total;\n        total\n    }\n\n    let n = n as usize;\n    // Bar dva mesta, da bi polazni slučajevi stali i kad je n = 1.\n    let mut known = vec![0; n.max(1) + 1];\n    // Polazni slučajevi su već u tabeli, pa ih rekurzija ne ispituje.\n    known[0] = 1;\n    known[1] = 1;\n\n    ways(n, &mut known)\n}\n",
  "recursive": "pub fn climb_stairs(n: i32) -> i32 {\n    // Unutrašnja funkcija poziva samu sebe po imenu, pa ceo kod radi i\n    // kad se prekopira u LeetCode, gde je spoljašnja deo tipa Solution.\n    fn ways(n: i32) -> i32 {\n        // Za 0 stepenika postoji jedan način: ne pomerati se. Za 1\n        // takođe jedan. Bez oba slučaja bi poziv za 1 otišao na -1.\n        if n <= 1 {\n            return 1;\n        }\n\n        // Na stepenik n se stiže ili sa prethodnog, ili sa onog pre\n        // njega. To su različiti načini, jer im je poslednji skok\n        // različit, pa se samo saberu.\n        ways(n - 1) + ways(n - 2)\n    }\n\n    ways(n)\n}\n",
  "two_variables": "pub fn climb_stairs(n: i32) -> i32 {\n    // Broj načina za prethodni stepenik i za onaj na kom stojimo. Na\n    // početku su to stepenici 0 i 1, a za oba postoji tačno jedan način.\n    let (mut below, mut here) = (1, 1);\n\n    // Na stepeniku 1 već stojimo, pa preostaje n - 1 korak. Jedan korak\n    // više bi za n = 45 računao i stepenik 46, a on ne staje u i32.\n    for _ in 1..n {\n        // Desna strana se izračuna cela pre upisa, pa pomoćna promenljiva\n        // za staru vrednost nije potrebna.\n        (below, here) = (here, below + here);\n    }\n\n    here\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "recursive": 3.4,
    "memo": 30.2,
    "two_variables": 2.6,
    "matrix_power": 3.5
   },
   {
    "n": 2,
    "recursive": 5,
    "memo": 34.6,
    "two_variables": 2.9,
    "matrix_power": 6
   },
   {
    "n": 5,
    "recursive": 16,
    "memo": 47.6,
    "two_variables": 7.6,
    "matrix_power": 7.6
   },
   {
    "n": 10,
    "recursive": 117.8,
    "memo": 68.7,
    "two_variables": 8.8,
    "matrix_power": 9.7
   },
   {
    "n": 15,
    "recursive": 1069.2,
    "memo": 98,
    "two_variables": 10.3,
    "matrix_power": 9.7
   },
   {
    "n": 20,
    "recursive": 10564,
    "memo": 132,
    "two_variables": 9.5,
    "matrix_power": 11.2
   },
   {
    "n": 30,
    "recursive": 741948.9,
    "memo": 256.8,
    "two_variables": 10.7,
    "matrix_power": 11.2
   },
   {
    "n": 40,
    "recursive": null,
    "memo": 350.3,
    "two_variables": 11.9,
    "matrix_power": 13.6
   },
   {
    "n": 45,
    "recursive": null,
    "memo": 386,
    "two_variables": 13.7,
    "matrix_power": 13.6
   }
  ],
  "same": [
   {
    "n": 1,
    "recursive": 3.4,
    "memo": 30.3,
    "two_variables": 2.6,
    "matrix_power": 3.5
   },
   {
    "n": 2,
    "recursive": 5,
    "memo": 34.6,
    "two_variables": 2.9,
    "matrix_power": 6
   },
   {
    "n": 5,
    "recursive": 16,
    "memo": 50.4,
    "two_variables": 4.5,
    "matrix_power": 7.6
   },
   {
    "n": 10,
    "recursive": 168.4,
    "memo": 78.4,
    "two_variables": 3.9,
    "matrix_power": 9.7
   },
   {
    "n": 15,
    "recursive": 1956.5,
    "memo": 91.5,
    "two_variables": 7,
    "matrix_power": 9.7
   },
   {
    "n": 20,
    "recursive": 21866.3,
    "memo": 146.7,
    "two_variables": 6.2,
    "matrix_power": 11.2
   },
   {
    "n": 30,
    "recursive": 2695390.9,
    "memo": 280.3,
    "two_variables": 8.9,
    "matrix_power": 11.2
   },
   {
    "n": 40,
    "recursive": null,
    "memo": 384.6,
    "two_variables": 12.2,
    "matrix_power": 13.6
   },
   {
    "n": 45,
    "recursive": null,
    "memo": 439,
    "two_variables": 11.3,
    "matrix_power": 13.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Fibonacci numbers",
     "fibonacijevi-brojevi.html"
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
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Memoization",
     "memoizacija.html"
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
     "Matrix",
     "matrica.html"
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
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
