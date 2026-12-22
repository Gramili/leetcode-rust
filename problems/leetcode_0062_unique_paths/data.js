// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binomial": "pub fn unique_paths(m: i32, n: i32) -> i32 {\n    // Koraka nadole je m - 1, a udesno n - 1. Svejedno je kojima biramo\n    // mesta, pa uzimamo ređe: petlja je tada kraća.\n    let few = (m.min(n) - 1) as u64;\n    let many = (m.max(n) - 1) as u64;\n\n    // Kad ređih koraka nema, put je jedan.\n    let mut ways = 1;\n    for k in 1..=few {\n        // Pre ovog reda je ways = C(many + k - 1, k - 1), posle njega je\n        // C(many + k, k). Prvo množenje, pa deljenje: tako je deljenje\n        // uvek bez ostatka. Proizvod ume da pređe i32, zato u64.\n        ways = ways * (many + k) / k;\n    }\n\n    // Zadatak garantuje da odgovor nije veći od 2 000 000 000.\n    ways as i32\n}\n",
  "brute_force": "pub fn unique_paths(m: i32, n: i32) -> i32 {\n    /// Broj puteva kroz tabelu sa `rows` redova i `cols` kolona.\n    fn paths(rows: i32, cols: i32) -> i32 {\n        // Jedan red ili jedna kolona: samo pravo, pa je put jedan.\n        if rows == 1 || cols == 1 {\n            return 1;\n        }\n        // Posle koraka nadole ostaje tabela sa jednim redom manje, a posle\n        // koraka udesno sa jednom kolonom manje. Putevi iz te dve grupe se\n        // razlikuju već u prvom koraku, pa se ništa ne broji dvaput.\n        let down = paths(rows - 1, cols);\n        let right = paths(rows, cols - 1);\n        down + right\n    }\n\n    paths(m, n)\n}\n",
  "memo": "pub fn unique_paths(m: i32, n: i32) -> i32 {\n    /// Broj puteva od polja (row, col) do donjeg desnog ugla.\n    fn paths(row: usize, col: usize, known: &mut [Vec<i32>]) -> i32 {\n        // Na donjoj ili desnoj ivici je put samo jedan, pravo do cilja.\n        if row == known.len() - 1 || col == known[0].len() - 1 {\n            return 1;\n        }\n        // Puteva uvek ima bar jedan, pa 0 sigurno znači \"nije računato\".\n        if known[row][col] != 0 {\n            return known[row][col];\n        }\n        let down = paths(row + 1, col, known);\n        let right = paths(row, col + 1, known);\n        // Upis pre povratka: sledeći ko pita dobija gotov broj.\n        known[row][col] = down + right;\n        down + right\n    }\n\n    let mut known = vec![vec![0; n as usize]; m as usize];\n    paths(0, 0, &mut known)\n}\n",
  "one_row": "pub fn unique_paths(m: i32, n: i32) -> i32 {\n    // Broj puteva do svakog polja u gornjem redu: samo pravo udesno.\n    let mut ways = vec![1; n as usize];\n\n    for _ in 1..m {\n        // Prva kolona ostaje 1, jer se do nje stiže samo pravo nadole.\n        for col in 1..ways.len() {\n            // Pre upisa je u ways[col] još broj iz gornjeg reda, a levi\n            // sused je već prepisan brojem iz sadašnjeg reda. Tako jedan\n            // red zamenjuje celu tabelu.\n            ways[col] += ways[col - 1];\n        }\n    }\n\n    // Poslednje polje je cilj. n je bar 1, pa red nikad nije prazan.\n    ways[ways.len() - 1]\n}\n"
 },
 "bench": {
  "low": [
   {
    "n": 2,
    "brute_force": 15.2,
    "memo": 151,
    "one_row": 27.7,
    "binomial": 5.7
   },
   {
    "n": 4,
    "brute_force": 176.2,
    "memo": 251.4,
    "one_row": 34.4,
    "binomial": 13.8
   },
   {
    "n": 8,
    "brute_force": 3760.1,
    "memo": 480.2,
    "one_row": 42.6,
    "binomial": 29.1
   },
   {
    "n": 12,
    "brute_force": 27854.4,
    "memo": 738.2,
    "one_row": 51.1,
    "binomial": 29
   },
   {
    "n": 17,
    "brute_force": 172274.8,
    "memo": 1035.5,
    "one_row": 61.8,
    "binomial": 29.1
   },
   {
    "n": 30,
    "brute_force": 3806967.5,
    "memo": 1881.1,
    "one_row": 93,
    "binomial": 29.3
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 3559.2,
    "one_row": 143.9,
    "binomial": 29.7
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 7078.9,
    "one_row": 267.3,
    "binomial": 34.9
   }
  ],
  "square": [
   {
    "n": 2,
    "brute_force": 4.8,
    "memo": 74,
    "one_row": 21.7,
    "binomial": 5.7
   },
   {
    "n": 4,
    "brute_force": 41,
    "memo": 163.7,
    "one_row": 29.4,
    "binomial": 13.8
   },
   {
    "n": 8,
    "brute_force": 7557.5,
    "memo": 558.3,
    "one_row": 45.5,
    "binomial": 33.8
   },
   {
    "n": 12,
    "brute_force": 1566219.5,
    "memo": 1261.7,
    "one_row": 70.3,
    "binomial": 63.2
   },
   {
    "n": 17,
    "brute_force": null,
    "memo": 2504.5,
    "one_row": 110.9,
    "binomial": 116.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binomial coefficients",
     "binomni-koeficijenti.html"
    ],
    [
     "Combinations",
     "kombinacije.html"
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
