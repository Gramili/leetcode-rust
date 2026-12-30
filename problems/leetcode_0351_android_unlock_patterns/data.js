// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn number_of_patterns(m: i32, n: i32) -> i32 {\n    /// Tačka preko koje linija od `a` do `b` prelazi, ako postoji.\n    /// Tačke su 0 do 8, red po red.\n    fn between(a: usize, b: usize) -> Option<usize> {\n        let same_row_parity = (a / 3) % 2 == (b / 3) % 2;\n        let same_col_parity = (a % 3) % 2 == (b % 3) % 2;\n        // sredina duži je tačka samo kad su oba zbira parna\n        (same_row_parity && same_col_parity).then_some((a + b) / 2)\n    }\n\n    /// Koliko ispravnih uzoraka počinje onim što je već nacrtano.\n    fn count(\n        last: usize,\n        length: i32, // koliko je tačaka već spojeno\n        m: i32,\n        n: i32,\n        used: &mut [bool; 9],\n    ) -> i32 {\n        // i ovo što je nacrtano je uzorak, ako nije prekratko\n        let mut total = i32::from(length >= m);\n        if length == n {\n            return total;\n        }\n        for next in 0..9 {\n            if used[next] {\n                continue;\n            }\n            if between(last, next).is_some_and(|dot| !used[dot]) {\n                continue; // preskočila bi slobodnu tačku\n            }\n            used[next] = true;\n            total += count(next, length + 1, m, n, used);\n            used[next] = false; // slobodna je za druge uzorke\n        }\n        total\n    }\n\n    let mut total = 0;\n    for first in 0..9 {\n        let mut used = [false; 9];\n        used[first] = true;\n        total += count(first, 1, m, n, &mut used);\n    }\n    total\n}\n",
  "subset_dp": "pub fn number_of_patterns(m: i32, n: i32) -> i32 {\n    /// Osam linija sa tri tačke: kraj, sredina, kraj.\n    const LINES: [(usize, usize, usize); 8] = [\n        (0, 1, 2), // redovi\n        (3, 4, 5),\n        (6, 7, 8),\n        (0, 3, 6), // kolone\n        (1, 4, 7),\n        (2, 5, 8),\n        (0, 4, 8), // dijagonale\n        (2, 4, 6),\n    ];\n    const ALL: usize = (1 << 9) - 1;\n\n    // bit tačke koja je na putu, ili 0 kad ništa ne smeta\n    let mut over = [[0_usize; 9]; 9];\n    for (a, middle, b) in LINES {\n        over[a][b] = 1 << middle;\n        over[b][a] = 1 << middle;\n    }\n\n    // ways[used][last]: koliko uzoraka koristi baš tačke iz used,\n    // a završava se u last\n    let mut ways = [[0_i32; 9]; ALL + 1];\n    ways[1 << 0][0] = 4; // ugao vredi za sva četiri ugla\n    ways[1 << 1][1] = 4; // ivica vredi za sve četiri ivice\n    ways[1 << 4][4] = 1; // sredina je jedna\n\n    let mut total = 0;\n    for length in 1..=n {\n        // svi skupovi sa length tačaka, od najmanje maske naviše\n        let mut used = (1 << length) - 1;\n        while used <= ALL {\n            if length >= m {\n                total += ways[used].iter().sum::<i32>();\n            }\n            for last in 0..9 {\n                let count = ways[used][last];\n                if count == 0 || length == n {\n                    continue; // nema šta, ili nema kuda da se nastavi\n                }\n                let mut free = ALL & !used;\n                while free != 0 {\n                    let next = free.trailing_zeros() as usize;\n                    free &= free - 1; // sledeća slobodna tačka\n                    // sme ako na putu nema tačke, ili je upotrebljena\n                    if over[last][next] & !used == 0 {\n                        ways[used | 1 << next][next] += count;\n                    }\n                }\n            }\n            // Gosperov korak: sledeći broj sa isto toliko jedinica\n            let low = used & used.wrapping_neg();\n            let up = used + low;\n            used = up | ((used ^ up) >> (low.trailing_zeros() + 2));\n        }\n    }\n    total\n}\n",
  "symmetry": "pub fn number_of_patterns(m: i32, n: i32) -> i32 {\n    /// Osam linija sa tri tačke: kraj, sredina, kraj.\n    const LINES: [(usize, usize, usize); 8] = [\n        (0, 1, 2), // redovi\n        (3, 4, 5),\n        (6, 7, 8),\n        (0, 3, 6), // kolone\n        (1, 4, 7),\n        (2, 5, 8),\n        (0, 4, 8), // dijagonale\n        (2, 4, 6),\n    ];\n\n    struct Rules {\n        m: i32,\n        n: i32,\n        over: [[u16; 9]; 9], // bit tačke koja je na putu, ili 0\n    }\n\n    fn count(rules: &Rules, last: usize, length: i32, used: u16) -> i32 {\n        let mut total = i32::from(length >= rules.m);\n        if length == rules.n {\n            return total;\n        }\n        for next in 0..9 {\n            let bit = 1 << next;\n            // zabranjeno: tačka je upotrebljena, ili je na putu slobodna\n            if used & bit == 0 && rules.over[last][next] & !used == 0 {\n                total += count(rules, next, length + 1, used | bit);\n            }\n        }\n        total\n    }\n\n    let mut over = [[0; 9]; 9];\n    for (a, middle, b) in LINES {\n        over[a][b] = 1 << middle;\n        over[b][a] = 1 << middle;\n    }\n    let rules = Rules { m, n, over };\n    let starting_at = |dot: usize| count(&rules, dot, 1, 1 << dot);\n\n    let corner = starting_at(0); // isto važi za 2, 6 i 8\n    let edge = starting_at(1); // isto važi za 3, 5 i 7\n    let center = starting_at(4);\n    4 * corner + 4 * edge + center\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "backtracking": 36.8,
    "symmetry": 28.2,
    "subset_dp": 431.7
   },
   {
    "n": 2,
    "backtracking": 373.6,
    "symmetry": 99.8,
    "subset_dp": 637.2
   },
   {
    "n": 3,
    "backtracking": 2315.1,
    "symmetry": 514.2,
    "subset_dp": 1286.6
   },
   {
    "n": 4,
    "backtracking": 15112.9,
    "symmetry": 2772.9,
    "subset_dp": 2979
   },
   {
    "n": 5,
    "backtracking": 115447,
    "symmetry": 13012.3,
    "subset_dp": 6058.1
   },
   {
    "n": 6,
    "backtracking": 532727.5,
    "symmetry": 65533.2,
    "subset_dp": 9603.6
   },
   {
    "n": 7,
    "backtracking": 1748821.5,
    "symmetry": 237153.2,
    "subset_dp": 13631.7
   },
   {
    "n": 8,
    "backtracking": 3949912.3,
    "symmetry": 564065,
    "subset_dp": 14731.5
   },
   {
    "n": 9,
    "backtracking": 6009442,
    "symmetry": 982053.5,
    "subset_dp": 15203.8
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Bitmask DP",
     "dp-nad-podskupovima.html"
    ],
    [
     "Gosper's hack",
     "gosperov-postupak.html"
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
     "Array",
     "niz.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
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
     "const",
     "const.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
