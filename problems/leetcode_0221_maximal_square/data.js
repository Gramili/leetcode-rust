// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_rows": "pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {\n    let (rows, words) = (matrix.len(), matrix[0].len().div_ceil(64));\n    // Bit c reda r je 1 ako je (r, c) gornji levi ugao punog kvadrata\n    // strane `side`. Za stranu 1 to je sama mreža.\n    let mut corners: Vec<u64> = Vec::with_capacity(rows * words);\n    for row in &matrix {\n        for part in row.chunks(64) {\n            // Poslednja kolona uđe prva, pa kolona 0 završi na bitu 0.\n            let bits = part.iter().rev().map(|&cell| u64::from(cell == '1'));\n            corners.push(bits.fold(0, |word, bit| (word << 1) | bit));\n        }\n    }\n    if corners.iter().all(|&word| word == 0) {\n        return 0;\n    }\n\n    /// Uglovi kvadrata za `step` veće strane. Takav kvadrat pokrivaju\n    /// četiri manja: na mestu, i pomerena za `step` desno, dole i oboje.\n    /// Bez rupe između njih je samo dok je step <= side.\n    fn grow(corners: &[u64], words: usize, step: usize, out: &mut Vec<u64>) -> bool {\n        out.clear();\n        // Za poslednjih `step` redova donja dva kvadrata ne staju u mrežu.\n        let Some(kept) = corners.len().checked_sub(step * words) else {\n            return false;\n        };\n        // Desno: svaki red se preseče sa samim sobom, pomerenim za `step`\n        // kolona. Pomeraj su cele reči, pa ostatak unutar reči.\n        let (skip, shift) = (step / 64, step % 64);\n        for row in corners.chunks_exact(words) {\n            let at = |w: usize| row.get(w).copied().unwrap_or(0);\n            for (w, &here) in row.iter().enumerate() {\n                let low = at(w + skip) >> shift;\n                // Dva pomeraja, jer pomeraj za celih 64 nije dozvoljen.\n                let high = at(w + skip + 1) << 1 << (63 - shift);\n                out.push(here & (low | high));\n            }\n        }\n        // Dole: red se preseče sa onim koji je `step` redova niže.\n        let mut any = 0;\n        for i in 0..kept {\n            out[i] &= out[i + step * words];\n            any |= out[i];\n        }\n        out.truncate(kept);\n        any != 0\n    }\n\n    let mut next = Vec::with_capacity(corners.len());\n    let (mut side, mut step, mut doubling) = (1, 1, true);\n    while step > 0 {\n        if grow(&corners, words, step, &mut next) {\n            side += step;\n            std::mem::swap(&mut corners, &mut next);\n        } else {\n            // Toliki ne postoji. `corners` je netaknut, pa se od iste\n            // strane pokušava sa upola manjim korakom.\n            doubling = false;\n        }\n        step = if doubling { side } else { step / 2 };\n    }\n    (side * side) as i32\n}\n",
  "brute_force": "pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    let mut best = 0;\n    for r in 0..rows {\n        for c in 0..cols {\n            let mut side = 0;\n            // Kvadrat strane `side` je pun. Za jednu stranu veći se\n            // proverava samo novi donji red i nova desna kolona.\n            while r + side < rows\n                && c + side < cols\n                && (0..=side).all(|i| matrix[r + side][c + i] == '1')\n                && (0..=side).all(|i| matrix[r + i][c + side] == '1')\n            {\n                side += 1;\n            }\n            best = best.max(side);\n        }\n    }\n    // Traži se površina, a ne strana.\n    (best * best) as i32\n}\n",
  "dp_table": "pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    // Red i kolona nula stoje ispred mreže, pa i polja na ivici imaju\n    // sva tri suseda. Polje (r, c) mreže je zato na (r + 1, c + 1).\n    let mut side = vec![vec![0; cols + 1]; rows + 1];\n    let mut best = 0;\n    for r in 0..rows {\n        for c in 0..cols {\n            // U mreži su znakovi, pa se poredi sa znakom, ne sa brojem.\n            if matrix[r][c] == '1' {\n                let (above, left) = (side[r][c + 1], side[r + 1][c]);\n                let corner = side[r][c];\n                // Najmanji od tri suseda određuje dokle kvadrat može.\n                side[r + 1][c + 1] = 1 + above.min(left).min(corner);\n                best = best.max(side[r + 1][c + 1]);\n            }\n            // Za '0' ostaje nula, jer se na njoj ne završava ništa.\n        }\n    }\n    best * best\n}\n",
  "one_row": "pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {\n    // Pre upisa je u koloni strana iz prethodnog reda, a posle upisa nova.\n    let mut sides = vec![0; matrix[0].len()];\n    let mut best = 0;\n    for row in &matrix {\n        // Levo od prve kolone nema ničega.\n        let (mut left, mut corner) = (0, 0);\n        for (side, &cell) in sides.iter_mut().zip(row) {\n            // Stara vrednost se sačuva pre nego što se pregazi.\n            let above = *side;\n            let new = if cell == '1' {\n                1 + above.min(left).min(corner)\n            } else {\n                0\n            };\n            *side = new;\n            best = best.max(new);\n            // Ono što je sada gore i ovde, sledećoj koloni je ugao i levo.\n            corner = above;\n            left = new;\n        }\n    }\n    best * best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 1158.3,
    "dp_table": 1021.2,
    "one_row": 619,
    "bit_rows": 432
   },
   {
    "n": 30,
    "brute_force": 9634,
    "dp_table": 7022.7,
    "one_row": 4216.8,
    "bit_rows": 1566.2
   },
   {
    "n": 100,
    "brute_force": 104287.1,
    "dp_table": 65217,
    "one_row": 43708.2,
    "bit_rows": 11379.3
   },
   {
    "n": 300,
    "brute_force": 948988.4,
    "dp_table": 608795.7,
    "one_row": 384032,
    "bit_rows": 93944.8
   }
  ],
  "dense": [
   {
    "n": 10,
    "brute_force": 2474.5,
    "dp_table": 774.1,
    "one_row": 389.7,
    "bit_rows": 473.4
   },
   {
    "n": 30,
    "brute_force": 77240.1,
    "dp_table": 4892.8,
    "one_row": 2636.5,
    "bit_rows": 2031.6
   },
   {
    "n": 100,
    "brute_force": 2198899,
    "dp_table": 42850.2,
    "one_row": 27904.5,
    "bit_rows": 16847.6
   },
   {
    "n": 300,
    "brute_force": 17460036,
    "dp_table": 403776.2,
    "one_row": 246028.4,
    "bit_rows": 139707.2
   }
  ],
  "full": [
   {
    "n": 10,
    "brute_force": 2605.3,
    "dp_table": 740.5,
    "one_row": 389,
    "bit_rows": 457.2
   },
   {
    "n": 30,
    "brute_force": 146137.2,
    "dp_table": 4849.5,
    "one_row": 2610,
    "bit_rows": 1958
   },
   {
    "n": 100,
    "brute_force": 17521564,
    "dp_table": 42655.1,
    "one_row": 28004.5,
    "bit_rows": 13771.6
   },
   {
    "n": 300,
    "brute_force": 1358241233,
    "dp_table": 402559,
    "one_row": 247359.5,
    "bit_rows": 115719.5
   }
  ],
  "empty": [
   {
    "n": 10,
    "brute_force": 331.3,
    "dp_table": 502.4,
    "one_row": 263.7,
    "bit_rows": 241.7
   },
   {
    "n": 30,
    "brute_force": 2106.7,
    "dp_table": 2399.5,
    "one_row": 1251.1,
    "bit_rows": 1003.7
   },
   {
    "n": 100,
    "brute_force": 19788.6,
    "dp_table": 15294.2,
    "one_row": 12647,
    "bit_rows": 7718.3
   },
   {
    "n": 300,
    "brute_force": 155362.4,
    "dp_table": 151826.3,
    "one_row": 106639.8,
    "bit_rows": 62338.7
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
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunks",
     "chunks.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
