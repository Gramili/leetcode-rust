// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "peel_and_turn": "pub fn spiral_order(mut matrix: Vec<Vec<i32>>) -> Vec<i32> {\n    let mut order = Vec::new();\n\n    while !matrix.is_empty() {\n        // Gornji red je uvek sledeći deo spirale.\n        order.extend(matrix.remove(0));\n\n        // Posle poslednjeg reda nema kolona, pa će i nova tabela\n        // biti prazna i petlja staje.\n        let cols = matrix.first().map_or(0, Vec::len);\n\n        // Okretanje ulevo: poslednja kolona postaje gornji red,\n        // pretposlednja drugi, i tako redom.\n        matrix = (0..cols)\n            .rev()\n            .map(|col| matrix.iter().map(|row| row[col]).collect())\n            .collect();\n    }\n\n    order\n}\n",
  "run_lengths": "pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {\n    // Pomeraj po redu i koloni: desno, dole, levo, gore.\n    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];\n\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    let mut order = Vec::with_capacity(rows * cols);\n\n    // Koliko koraka ima sledeći vodoravni i sledeći uspravni deo.\n    // Gornji red uzima celu širinu, a desnoj koloni ugao već fali.\n    let mut runs = [cols, rows - 1];\n    // Jedno mesto levo od tabele, da prvi korak stane na početak.\n    let (mut row, mut col) = (0, -1);\n\n    for turn in (0..4).cycle() {\n        let steps = runs[turn % 2];\n        if steps == 0 {\n            break; // nema više nijednog polja u ovom pravcu\n        }\n        // Sledeći put je isti pravac kraći za jedno polje.\n        runs[turn % 2] -= 1;\n\n        let (down, right) = TURNS[turn];\n        for _ in 0..steps {\n            row += down;\n            col += right;\n            order.push(matrix[row as usize][col as usize]);\n        }\n    }\n\n    order\n}\n",
  "shrinking_bounds": "pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {\n    // Neobiđeni su redovi top..bottom i kolone left..right.\n    let (mut top, mut bottom) = (0, matrix.len());\n    let (mut left, mut right) = (0, matrix[0].len());\n    let mut order = Vec::with_capacity(bottom * right);\n\n    while top < bottom && left < right {\n        // Gornji red, sleva nadesno, odjednom.\n        order.extend_from_slice(&matrix[top][left..right]);\n        top += 1;\n\n        // Desna kolona, odozgo nadole. Ugao je već uzet.\n        right -= 1;\n        order.extend(matrix[top..bottom].iter().map(|row| row[right]));\n\n        // Donji red, zdesna nalevo, ali samo ako nije isti kao gornji.\n        if top < bottom {\n            bottom -= 1;\n            order.extend(matrix[bottom][left..right].iter().rev());\n        }\n\n        // Leva kolona, odozdo naviše, ako nije ista kao desna.\n        if left < right {\n            let side = matrix[top..bottom].iter().rev();\n            order.extend(side.map(|row| row[left]));\n            left += 1;\n        }\n    }\n\n    order\n}\n",
  "visited_marks": "pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {\n    // Pomeraj po redu i koloni: desno, dole, levo, gore.\n    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];\n\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    let mut seen = vec![vec![false; cols]; rows];\n    let mut order = Vec::with_capacity(rows * cols);\n    let (mut row, mut col, mut turn) = (0, 0, 0);\n\n    loop {\n        order.push(matrix[row][col]);\n        seen[row][col] = true;\n\n        // Susedno polje u datom smeru. None znači da ga nema, ili da\n        // je već obiđeno.\n        let ahead = |turn: usize| {\n            let (down, right) = TURNS[turn];\n            let r = row.checked_add_signed(down)?;\n            let c = col.checked_add_signed(right)?;\n            let free = !seen.get(r)?.get(c)?;\n            free.then_some((r, c))\n        };\n\n        // Skretanje je uvek udesno, i dovoljno je jedno.\n        if ahead(turn).is_none() {\n            turn = (turn + 1) % 4;\n        }\n        // Ni posle skretanja nema kuda: sve je obiđeno.\n        let Some(next) = ahead(turn) else {\n            return order;\n        };\n        (row, col) = next;\n    }\n}\n"
 },
 "bench": {
  "square": [
   {
    "n": 2,
    "peel_and_turn": 178.1,
    "visited_marks": 182.5,
    "run_lengths": 87.3,
    "shrinking_bounds": 78.2
   },
   {
    "n": 5,
    "peel_and_turn": 987.7,
    "visited_marks": 484.6,
    "run_lengths": 216.2,
    "shrinking_bounds": 144.6
   },
   {
    "n": 10,
    "peel_and_turn": 3685.6,
    "visited_marks": 1463.3,
    "run_lengths": 509.3,
    "shrinking_bounds": 273.3
   },
   {
    "n": 30,
    "peel_and_turn": 44314.3,
    "visited_marks": 9851.2,
    "run_lengths": 3327.3,
    "shrinking_bounds": 1345.4
   },
   {
    "n": 100,
    "peel_and_turn": 1060031,
    "visited_marks": 106563,
    "run_lengths": 31595.8,
    "shrinking_bounds": 7945.4
   },
   {
    "n": 300,
    "peel_and_turn": 20706788.5,
    "visited_marks": 808256.8,
    "run_lengths": 306079.6,
    "shrinking_bounds": 114378.9
   }
  ],
  "wide": [
   {
    "n": 2,
    "peel_and_turn": 63.6,
    "visited_marks": 142.8,
    "run_lengths": 72.6,
    "shrinking_bounds": 67.6
   },
   {
    "n": 5,
    "peel_and_turn": 402.8,
    "visited_marks": 328.5,
    "run_lengths": 137.2,
    "shrinking_bounds": 100.7
   },
   {
    "n": 10,
    "peel_and_turn": 2805.7,
    "visited_marks": 1195.8,
    "run_lengths": 395.2,
    "shrinking_bounds": 157.6
   },
   {
    "n": 30,
    "peel_and_turn": 53997.2,
    "visited_marks": 9536.6,
    "run_lengths": 2897.6,
    "shrinking_bounds": 742.5
   },
   {
    "n": 100,
    "peel_and_turn": 860383.5,
    "visited_marks": 99063.4,
    "run_lengths": 29409.6,
    "shrinking_bounds": 4342.1
   },
   {
    "n": 300,
    "peel_and_turn": 17672159,
    "visited_marks": 848320.5,
    "run_lengths": 288565,
    "shrinking_bounds": 81206
   }
  ],
  "tall": [
   {
    "n": 2,
    "peel_and_turn": 139.8,
    "visited_marks": 225.2,
    "run_lengths": 100.9,
    "shrinking_bounds": 92.2
   },
   {
    "n": 5,
    "peel_and_turn": 641.1,
    "visited_marks": 641.2,
    "run_lengths": 248.7,
    "shrinking_bounds": 205.5
   },
   {
    "n": 10,
    "peel_and_turn": 3385.4,
    "visited_marks": 1761.3,
    "run_lengths": 568.6,
    "shrinking_bounds": 387
   },
   {
    "n": 30,
    "peel_and_turn": 53983,
    "visited_marks": 12667.7,
    "run_lengths": 3703.9,
    "shrinking_bounds": 2106.7
   },
   {
    "n": 100,
    "peel_and_turn": 857691.5,
    "visited_marks": 100333.2,
    "run_lengths": 32795.2,
    "shrinking_bounds": 12079.5
   },
   {
    "n": 300,
    "peel_and_turn": 17713607.5,
    "visited_marks": 1020104.2,
    "run_lengths": 340698.2,
    "shrinking_bounds": 168061.9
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
     "extend",
     "extend.html"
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
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
