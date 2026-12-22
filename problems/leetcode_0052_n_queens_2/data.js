// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bitmask": "pub fn total_n_queens(n: i32) -> i32 {\n    /// Bit k u svakoj maski je kolona k u redu koji je na potezu.\n    fn count(all: u32, cols: u32, right: u32, left: u32) -> i32 {\n        if cols == all {\n            return 1; // u svakoj koloni je dama, pa su i redovi puni\n        }\n        let mut total = 0;\n        let mut free = all & !(cols | right | left);\n        while free != 0 {\n            let queen = free & free.wrapping_neg(); // najniža jedinica\n            free ^= queen;\n            // U redu ispod su dijagonale za jednu kolonu dalje.\n            let right = (right | queen) << 1;\n            let left = (left | queen) >> 1;\n            total += count(all, cols | queen, right, left);\n        }\n        total\n    }\n\n    count((1 << n) - 1, 0, 0, 0)\n}\n",
  "compare_queens": "pub fn total_n_queens(n: i32) -> i32 {\n    /// Na koliko načina mogu da se popune preostali redovi?\n    fn count(n: usize, queens: &mut Vec<usize>) -> i32 {\n        let row = queens.len();\n        if row == n {\n            return 1; // sve dame su postavljene: jedan raspored\n        }\n        let mut total = 0;\n        for col in 0..n {\n            let safe = queens.iter().enumerate().all(|(up, &other)| {\n                let gap = other.abs_diff(col);\n                // Ista kolona, ili razmak kolona jednak razmaku redova.\n                gap != 0 && gap != row - up\n            });\n            if safe {\n                queens.push(col);\n                total += count(n, queens);\n                queens.pop(); // skloni damu\n            }\n        }\n        total\n    }\n\n    count(n as usize, &mut Vec::new())\n}\n",
  "memo": "use std::collections::HashMap;\n\npub fn total_n_queens(n: i32) -> i32 {\n    type State = (u32, u32, u32); // kolone, desne i leve dijagonale\n\n    fn count(\n        all: u32, // sve kolone table\n        state: State,\n        known: &mut HashMap<State, i32>,\n    ) -> i32 {\n        let (cols, right, left) = state;\n        if cols == all {\n            return 1;\n        }\n        if let Some(&total) = known.get(&state) {\n            return total; // drugim putem se već stiglo dovde\n        }\n        let mut total = 0;\n        let mut free = all & !(cols | right | left);\n        while free != 0 {\n            let queen = free & free.wrapping_neg(); // najniža jedinica\n            free ^= queen;\n            let next = (\n                cols | queen,\n                // Bitovi van table se brišu, inače bi ista stanja\n                // izgledala različito.\n                ((right | queen) << 1) & all,\n                (left | queen) >> 1,\n            );\n            total += count(all, next, known);\n        }\n        known.insert(state, total);\n        total\n    }\n\n    count((1 << n) - 1, (0, 0, 0), &mut HashMap::new())\n}\n",
  "mirror": "pub fn total_n_queens(n: i32) -> i32 {\n    /// Dama u ovom redu ide na neku od kolona iz `free`.\n    fn count(all: u32, free: u32, cols: u32, right: u32, left: u32) -> i32 {\n        let (mut free, mut total) = (free, 0);\n        while free != 0 {\n            let queen = free & free.wrapping_neg(); // najniža jedinica\n            free ^= queen;\n            let cols = cols | queen;\n            if cols == all {\n                return 1; // poslednji red ima najviše jedno mesto\n            }\n            // U redu ispod su dijagonale za jednu kolonu dalje.\n            let right = (right | queen) << 1;\n            let left = (left | queen) >> 1;\n            let next = all & !(cols | right | left);\n            total += count(all, next, cols, right, left);\n        }\n        total\n    }\n\n    if n == 1 {\n        return 1; // jedina tabla koja je sama sebi ogledalo\n    }\n    let all = (1 << n) - 1;\n    let half = (1 << (n / 2)) - 1;\n\n    // Prva dama samo u levoj polovini.\n    let mut total = count(all, half, 0, 0, 0);\n    if n % 2 == 1 {\n        // Prva u sredini: ogledalo je ne pomera, pa se deli drugi red.\n        let queen = 1 << (n / 2);\n        let free = half & !(queen >> 1);\n        total += count(all, free, queen, queen << 1, queen >> 1);\n    }\n    2 * total // svaki raspored ima i svoju sliku u ogledalu\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 4,
    "compare_queens": 254.1,
    "bitmask": 83.6,
    "memo": 1210.9,
    "mirror": 47.8
   },
   {
    "n": 5,
    "compare_queens": 922.7,
    "bitmask": 227,
    "memo": 3137.7,
    "mirror": 125.6
   },
   {
    "n": 6,
    "compare_queens": 3759.3,
    "bitmask": 743,
    "memo": 10544.8,
    "mirror": 388.6
   },
   {
    "n": 7,
    "compare_queens": 23670.3,
    "bitmask": 2700.1,
    "memo": 43832.7,
    "mirror": 1376.6
   },
   {
    "n": 8,
    "compare_queens": 161834,
    "bitmask": 10224.4,
    "memo": 123190.7,
    "mirror": 5191
   },
   {
    "n": 9,
    "compare_queens": 870822.8,
    "bitmask": 67955.7,
    "memo": 709785.3,
    "mirror": 35540.1
   },
   {
    "n": 10,
    "compare_queens": 4480798,
    "bitmask": 319916.8,
    "memo": 3200530,
    "mirror": 174865
   },
   {
    "n": 11,
    "compare_queens": 23247979,
    "bitmask": 1556453,
    "memo": 14895230,
    "mirror": 854955.6
   },
   {
    "n": 12,
    "compare_queens": 110373375,
    "bitmask": 6788171,
    "memo": 64364257,
    "mirror": 4106257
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
     "N-Queens",
     "n-dama.html"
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
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "HashMap",
     "hashmap.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ]
   ]
  ]
 ]
};
