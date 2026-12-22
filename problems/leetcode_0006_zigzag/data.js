// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "grid": "pub fn convert(s: String, num_rows: i32) -> String {\n    let rows = num_rows as usize;\n    let bytes = s.as_bytes();\n\n    // Sa jednim redom nema spuštanja ni penjanja. Ako redova ima bar\n    // koliko i slova, svako je samo u svom redu. Tekst se ne menja.\n    if rows == 1 || rows >= bytes.len() {\n        return s;\n    }\n\n    // Jedno spuštanje i penjanje obuhvata 2k - 2 slova i k - 1 kolona.\n    // div_ceil zaokružuje naviše, pa i započet krug dobija svoje kolone.\n    let cycle = 2 * rows - 2;\n    let cols = bytes.len().div_ceil(cycle) * (rows - 1);\n\n    // Nula označava prazno polje; u tekstu iz zadatka se ne pojavljuje.\n    let mut grid = vec![vec![0_u8; cols]; rows];\n\n    let (mut row, mut col) = (0, 0);\n    for (i, &byte) in bytes.iter().enumerate() {\n        grid[row][col] = byte;\n        if i % cycle < rows - 1 {\n            // Prvih k - 1 koraka kruga: pravo nadole, u istoj koloni.\n            row += 1;\n        } else {\n            // Ostatak kruga: jedno polje gore i jedno udesno.\n            row -= 1;\n            col += 1;\n        }\n    }\n\n    // Čitanje red po red. Većina polja je prazna i samo se preskače.\n    let mut result = String::with_capacity(bytes.len());\n    for line in &grid {\n        for &byte in line.iter().filter(|&&byte| byte != 0) {\n            result.push(byte as char);\n        }\n    }\n    result\n}\n",
  "row_buffers": "pub fn convert(s: String, num_rows: i32) -> String {\n    let rows = num_rows as usize;\n\n    // Bez ovoga bi za jedan red prvi korak nadole izašao iz niza.\n    if rows == 1 || rows >= s.len() {\n        return s;\n    }\n\n    // Kolone nas ne zanimaju: unutar reda su slova već u pravom redosledu.\n    let mut lines = vec![String::new(); rows];\n\n    let mut row = 0;\n    let mut down = false; // na prvom slovu se odmah obrne u true\n    for letter in s.chars() {\n        lines[row].push(letter);\n\n        // Na gornjoj i donjoj ivici se menja smer.\n        if row == 0 || row == rows - 1 {\n            down = !down;\n        }\n        // Smer je već ispravljen, pa row ne može da izađe iz opsega.\n        if down { row += 1 } else { row -= 1 }\n    }\n\n    // Spoji redove odozgo nadole u jedan tekst.\n    lines.concat()\n}\n",
  "visit_by_row": "pub fn convert(s: String, num_rows: i32) -> String {\n    let rows = num_rows as usize;\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n\n    // Za k = 1 bi korak bio 2 - 2 = 0, a step_by(0) prekida program.\n    // Za k >= n je rezultat isti kao ulaz, pa nema šta da se računa.\n    if rows == 1 || rows >= n {\n        return s;\n    }\n\n    // Posle 2k - 2 slova putanja je opet u prvom redu i sve se ponavlja.\n    let cycle = 2 * rows - 2;\n    let mut result = String::with_capacity(n);\n\n    for row in 0..rows {\n        // Slova iz ovog reda na putu nadole: row, row + cycle, ...\n        for down in (row..n).step_by(cycle) {\n            result.push(bytes[down] as char);\n\n            // Isti red na putu nagore. Do dna ima k - 1 - row koraka i\n            // isto toliko nazad, ukupno cycle - 2 * row.\n            let up = down + cycle - 2 * row;\n\n            // U prvom i poslednjem redu se put samo okreće, pa tu nema\n            // drugog slova. Poslednji krug može i da bude nepotpun.\n            if row > 0 && row < rows - 1 && up < n {\n                result.push(bytes[up] as char);\n            }\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "four_rows": [
   {
    "n": 10,
    "grid": 264.1,
    "row_buffers": 274.7,
    "visit_by_row": 93.2
   },
   {
    "n": 30,
    "grid": 419.1,
    "row_buffers": 430.5,
    "visit_by_row": 134.4
   },
   {
    "n": 100,
    "grid": 989,
    "row_buffers": 1271.2,
    "visit_by_row": 283.4
   },
   {
    "n": 300,
    "grid": 2617.9,
    "row_buffers": 2473.7,
    "visit_by_row": 716.1
   },
   {
    "n": 1000,
    "grid": 8202.2,
    "row_buffers": 6244.6,
    "visit_by_row": 2169
   },
   {
    "n": 3000,
    "grid": 24286.5,
    "row_buffers": 16258.4,
    "visit_by_row": 6263.6
   },
   {
    "n": 10000,
    "grid": 79845.3,
    "row_buffers": 50429,
    "visit_by_row": 20458.6
   }
  ],
  "half_rows": [
   {
    "n": 10,
    "grid": 304.3,
    "row_buffers": 330,
    "visit_by_row": 101
   },
   {
    "n": 30,
    "grid": 949.7,
    "row_buffers": 993.4,
    "visit_by_row": 207.6
   },
   {
    "n": 100,
    "grid": 7073.9,
    "row_buffers": 4041.3,
    "visit_by_row": 582.6
   },
   {
    "n": 300,
    "grid": 40088.6,
    "row_buffers": 12366.6,
    "visit_by_row": 1620.1
   },
   {
    "n": 1000,
    "grid": 373423.2,
    "row_buffers": 39306.8,
    "visit_by_row": 5286
   },
   {
    "n": 3000,
    "grid": 3369867.6,
    "row_buffers": 112532.1,
    "visit_by_row": 15813
   },
   {
    "n": 10000,
    "grid": 44297403.3,
    "row_buffers": 400153.7,
    "visit_by_row": 52354.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Cycle and stride",
     "ciklus-i-korak.html"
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
     "Matrix",
     "matrica.html"
    ],
    [
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
