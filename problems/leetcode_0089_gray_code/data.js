// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flip_one_bit": "pub fn gray_code(n: i32) -> Vec<i32> {\n    let mut codes = Vec::with_capacity(1 << n);\n    let mut current = 0;\n    codes.push(current);\n\n    for i in 1..1_i32 << n {\n        // Bit 0 se obrće u svakom drugom koraku, bit 1 u svakom četvrtom,\n        // i tako redom. Baš toliko nula ima na kraju broja i.\n        current ^= 1 << i.trailing_zeros();\n        codes.push(current);\n    }\n\n    codes\n}\n",
  "formula": "pub fn gray_code(n: i32) -> Vec<i32> {\n    // Bit rezultata je 1 tačno tamo gde se u broju i razlikuju taj bit i\n    // prvi viši od njega. Pomeranje udesno dovede viši bit na isto mesto,\n    // a XOR ih uporedi, sve parove odjednom.\n    (0..1 << n).map(|i| i ^ (i >> 1)).collect()\n}\n",
  "greedy_visited": "pub fn gray_code(n: i32) -> Vec<i32> {\n    let total = 1_usize << n;\n\n    // Za svaki broj: da li je već u nizu. Kreće se od nule.\n    let mut used = vec![false; total];\n    used[0] = true;\n    let mut codes = vec![0];\n    let mut current = 0_usize;\n\n    // Sused je broj koji se razlikuje u jednom bitu. Ima ih n, a uzima se\n    // prvi slobodan, od najnižeg bita. Kad slobodnih više nema, kraj je.\n    while let Some(next) = (0..n)\n        .map(|bit| current ^ 1 << bit)\n        .find(|&code| !used[code])\n    {\n        used[next] = true;\n        codes.push(next as i32);\n        current = next;\n    }\n\n    codes\n}\n",
  "mirror": "pub fn gray_code(n: i32) -> Vec<i32> {\n    // Konačna dužina je poznata, pa spisak ne mora da se seli dok raste.\n    let mut codes = Vec::with_capacity(1 << n);\n    // Za nula bitova postoji samo jedan broj.\n    codes.push(0);\n\n    for bit in 0..n {\n        // Ide se unazad, pa je prvi nov broj isti kao poslednji stari, uz\n        // jedan nov bit. Na spoju se zato menja tačno jedan bit.\n        for i in (0..codes.len()).rev() {\n            codes.push(codes[i] | 1 << bit);\n        }\n    }\n\n    codes\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 1,
    "greedy_visited": 72.6,
    "mirror": 24.8,
    "flip_one_bit": 25.8,
    "formula": 23.6
   },
   {
    "n": 2,
    "greedy_visited": 77.3,
    "mirror": 28.8,
    "flip_one_bit": 27.2,
    "formula": 24.2
   },
   {
    "n": 4,
    "greedy_visited": 203.1,
    "mirror": 43.4,
    "flip_one_bit": 35.2,
    "formula": 24.2
   },
   {
    "n": 6,
    "greedy_visited": 408.8,
    "mirror": 97.1,
    "flip_one_bit": 76.8,
    "formula": 30.3
   },
   {
    "n": 8,
    "greedy_visited": 1105.4,
    "mirror": 281.1,
    "flip_one_bit": 230.9,
    "formula": 60.6
   },
   {
    "n": 10,
    "greedy_visited": 3036.6,
    "mirror": 965.8,
    "flip_one_bit": 884.3,
    "formula": 205
   },
   {
    "n": 12,
    "greedy_visited": 10285.2,
    "mirror": 3425.5,
    "flip_one_bit": 3311.6,
    "formula": 601.8
   },
   {
    "n": 14,
    "greedy_visited": 41293.1,
    "mirror": 13632.1,
    "flip_one_bit": 13588,
    "formula": 2236.5
   },
   {
    "n": 16,
    "greedy_visited": 156616.1,
    "mirror": 55497.8,
    "flip_one_bit": 55607.3,
    "formula": 8727.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Gray code",
     "grejov-kod.html"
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
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "rev",
     "rev.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
