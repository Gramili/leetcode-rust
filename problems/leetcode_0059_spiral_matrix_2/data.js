// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "inside_out": "pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {\n    let mut matrix: Vec<Vec<i32>> = Vec::new();\n    // Brojevi od low naviše su već upisani.\n    let mut low = n * n + 1;\n\n    while low > 1 {\n        // Posle okretanja udesno red je dugačak koliko je bilo redova.\n        let width = matrix.len().max(1) as i32;\n        let cols = matrix.first().map_or(0, Vec::len);\n        matrix = (0..cols)\n            .map(|col| matrix.iter().rev().map(|row| row[col]).collect())\n            .collect();\n\n        // Novi gornji red su brojevi neposredno pre već upisanih.\n        low -= width;\n        matrix.insert(0, (low..low + width).collect());\n    }\n\n    matrix\n}\n",
  "ring_formula": "pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {\n    let value = |row: i32, col: i32| {\n        // Koliko je polje udaljeno od najbliže ivice.\n        let ring = row.min(col).min(n - 1 - row).min(n - 1 - col);\n        // Koliko je brojeva potrošeno na spoljne prstenove.\n        let outside = 4 * ring * (n - ring);\n        // Udaljenost od gornjeg levog ugla prstena, po redu i koloni.\n        let away = (row - ring) + (col - ring);\n\n        if row <= col {\n            // Gornja i desna stranica: broj raste sa udaljenošću.\n            outside + away + 1\n        } else {\n            // Donja i leva: isti put, meren od kraja prstena.\n            let around = 4 * (n - 1 - 2 * ring);\n            outside + around - away + 1\n        }\n    };\n\n    (0..n)\n        .map(|row| (0..n).map(|col| value(row, col)).collect())\n        .collect()\n}\n",
  "shrinking_bounds": "pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {\n    let size = n as usize;\n    let mut matrix = vec![vec![0; size]; size];\n    let mut values = 1..;\n\n    // Spoljni prsten ide od 0 do size - 1, sledeći od 1 do size - 2.\n    for first in 0..size.div_ceil(2) {\n        let last = size - 1 - first;\n\n        // Gornji red, zajedno sa oba ugla.\n        for cell in &mut matrix[first][first..=last] {\n            *cell = values.next().unwrap();\n        }\n        // Desna kolona, odozgo nadole, sa donjim uglom.\n        for row in &mut matrix[first + 1..=last] {\n            row[last] = values.next().unwrap();\n        }\n        // Donji red, zdesna nalevo. U srednjem polju je opseg prazan.\n        for cell in matrix[last][first..last].iter_mut().rev() {\n            *cell = values.next().unwrap();\n        }\n        // Leva kolona, odozdo naviše, do ispod gornjeg reda.\n        for row in matrix[first..last].iter_mut().skip(1).rev() {\n            row[first] = values.next().unwrap();\n        }\n    }\n\n    matrix\n}\n",
  "turn_on_filled": "pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {\n    // Pomeraj po redu i koloni: desno, dole, levo, gore.\n    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];\n\n    let size = n as usize;\n    // Nula znači da je polje slobodno: upisuju se samo brojevi od 1.\n    let mut matrix = vec![vec![0; size]; size];\n    let (mut row, mut col, mut turn) = (0, 0, 0);\n\n    for value in 1..=n * n {\n        matrix[row][col] = value;\n\n        // Susedno polje u datom smeru, ako postoji i ako je slobodno.\n        let ahead = |turn: usize| {\n            let (down, right) = TURNS[turn];\n            let r = row.checked_add_signed(down)?;\n            let c = col.checked_add_signed(right)?;\n            (*matrix.get(r)?.get(c)? == 0).then_some((r, c))\n        };\n\n        if ahead(turn).is_none() {\n            turn = (turn + 1) % 4;\n        }\n        // Posle poslednjeg broja nema slobodnog polja, pa se ostaje.\n        (row, col) = ahead(turn).unwrap_or((row, col));\n    }\n\n    matrix\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "inside_out": 84.7,
    "turn_on_filled": 88.6,
    "shrinking_bounds": 79,
    "ring_formula": 72
   },
   {
    "n": 2,
    "inside_out": 295.1,
    "turn_on_filled": 133.5,
    "shrinking_bounds": 103.4,
    "ring_formula": 120.3
   },
   {
    "n": 5,
    "inside_out": 1379.1,
    "turn_on_filled": 351,
    "shrinking_bounds": 202.6,
    "ring_formula": 273.5
   },
   {
    "n": 10,
    "inside_out": 4744.1,
    "turn_on_filled": 936.3,
    "shrinking_bounds": 397.8,
    "ring_formula": 697.6
   },
   {
    "n": 20,
    "inside_out": 19489.9,
    "turn_on_filled": 3568.8,
    "shrinking_bounds": 842.1,
    "ring_formula": 2120.5
   },
   {
    "n": 50,
    "inside_out": 185167.5,
    "turn_on_filled": 22047.6,
    "shrinking_bounds": 5601.3,
    "ring_formula": 12585.1
   },
   {
    "n": 100,
    "inside_out": 975457.4,
    "turn_on_filled": 87599.5,
    "shrinking_bounds": 20876.9,
    "ring_formula": 47445.3
   },
   {
    "n": 300,
    "inside_out": 19112496,
    "turn_on_filled": 743284.5,
    "shrinking_bounds": 203008.1,
    "ring_formula": 441096
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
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
     "Matrix transpose",
     "transponovanje.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Spiral traversal",
     "obilazak-po-spirali.html"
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
     "checked_add_signed",
     "checked-add-signed.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ]
   ]
  ]
 ]
};
