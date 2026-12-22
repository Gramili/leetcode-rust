// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    let mut best = 0;\n\n    for top in 0..rows {\n        for left in 0..cols {\n            // Koliko kolona još može da se koristi. Na početku sve desno od\n            // ugla, a svaki sledeći red širinu može samo da smanji.\n            let mut width = cols - left;\n\n            for (height, row) in (1..).zip(&matrix[top..]) {\n                // U novom redu se broje uzastopne jedinice od leve ivice,\n                // ali ne dalje od dosadašnje širine.\n                width = row[left..left + width]\n                    .iter()\n                    .take_while(|&&cell| cell == '1')\n                    .count();\n\n                // Leva kolona ima nulu, pa niži pravougaonik ne postoji.\n                if width == 0 {\n                    break;\n                }\n                best = best.max(width * height);\n            }\n        }\n    }\n    best as i32\n}\n",
  "column_bounds": "pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {\n    let cols = matrix[0].len();\n    let mut best = 0;\n\n    // Za svaku kolonu: koliko jedinica stoji jedna na drugoj, računajući\n    // od tekućeg reda naviše, i mesta left..right do kojih ta visina ide.\n    let mut height = vec![0; cols];\n    let mut left = vec![0; cols];\n    let mut right = vec![cols; cols];\n\n    for row in &matrix {\n        // Prvo zdesna: zero je najbliža nula desno, ili kraj reda.\n        let mut zero = cols;\n        for c in (0..cols).rev() {\n            if row[c] == '1' {\n                // Važi uža od dve granice: ovog reda i redova iznad.\n                right[c] = right[c].min(zero);\n            } else {\n                // Stub je prekinut, pa redovi iznad više ne ograničavaju.\n                right[c] = cols;\n                zero = c;\n            }\n        }\n\n        // Zatim sleva: start je mesto odmah posle najbliže nule levo.\n        let mut start = 0;\n        for c in 0..cols {\n            if row[c] == '1' {\n                height[c] += 1;\n                left[c] = left[c].max(start);\n                // Visina i oba kraja su poznati.\n                best = best.max(height[c] * (right[c] - left[c]));\n            } else {\n                height[c] = 0;\n                left[c] = 0;\n                start = c + 1;\n            }\n        }\n    }\n    best as i32\n}\n",
  "row_histograms": "pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {\n    // Visina stuba u svakoj koloni: jedinice od tekućeg reda naviše.\n    let mut heights = vec![0; matrix[0].len()];\n    // Stek iz zadatka 84; pravi se jednom, a koristi za svaki red.\n    let mut open: Vec<(usize, i32)> = Vec::with_capacity(heights.len() + 1);\n    let mut best = 0;\n\n    for row in &matrix {\n        // Jedinica podiže stub za jedan, a nula ga ruši do tla.\n        for (height, &cell) in heights.iter_mut().zip(row) {\n            *height = if cell == '1' { *height + 1 } else { 0 };\n        }\n\n        // Najveći pravougaonik čije dno stoji baš na ovom redu. Zamišljen\n        // stub visine 0 na kraju zatvara sve što je ostalo.\n        for (i, h) in heights.iter().copied().chain([0]).enumerate() {\n            let mut start = i;\n            while let Some(&(from, height)) = open.last() {\n                if height <= h {\n                    break;\n                }\n                // Viši stub ne može dalje od i: širina mu je gotova.\n                open.pop();\n                best = best.max(height * (i - from) as i32);\n                // Novi stub staje i tamo gde su bili viši od njega.\n                start = from;\n            }\n            open.push((start, h));\n        }\n        // Ostale su samo visine 0; sledeći red počinje od praznog steka.\n        open.clear();\n    }\n    best\n}\n",
  "row_widths": "pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {\n    let cols = matrix[0].len();\n    let mut best = 0;\n\n    // widths[r][c]: koliko uzastopnih jedinica se završava na polju (r, c).\n    let mut widths: Vec<Vec<i32>> = Vec::with_capacity(matrix.len());\n\n    for (bottom, row) in matrix.iter().enumerate() {\n        // Dužina raste dok traju jedinice, a nula je vraća na početak.\n        let mut run = 0;\n        let lengths = row.iter().map(|&cell| {\n            run = if cell == '1' { run + 1 } else { 0 };\n            run\n        });\n        widths.push(lengths.collect());\n\n        // Svako polje je donji desni ugao. Red po red naviše, širina je\n        // najkraći niz jedinica do tada.\n        for col in 0..cols {\n            let mut width = widths[bottom][col];\n            for (height, line) in (1..).zip(widths.iter().rev()) {\n                width = width.min(line[col]);\n                // Kroz nulu se ne može dalje naviše.\n                if width == 0 {\n                    break;\n                }\n                best = best.max(width * height);\n            }\n        }\n    }\n    best\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 5,
    "brute_force": 412.9,
    "row_widths": 498.5,
    "column_bounds": 376.4,
    "row_histograms": 420.4
   },
   {
    "n": 10,
    "brute_force": 1440.9,
    "row_widths": 1606.1,
    "column_bounds": 1263.3,
    "row_histograms": 1173.4
   },
   {
    "n": 20,
    "brute_force": 5341.6,
    "row_widths": 5315,
    "column_bounds": 4424.9,
    "row_histograms": 3772.9
   },
   {
    "n": 50,
    "brute_force": 32993.2,
    "row_widths": 30910.7,
    "column_bounds": 26449.8,
    "row_histograms": 20294
   },
   {
    "n": 100,
    "brute_force": 130951.3,
    "row_widths": 118141.3,
    "column_bounds": 103719.8,
    "row_histograms": 81498.2
   },
   {
    "n": 200,
    "brute_force": 521123.4,
    "row_widths": 459770.8,
    "column_bounds": 411072.9,
    "row_histograms": 304269.8
   }
  ],
  "dense": [
   {
    "n": 5,
    "brute_force": 411.3,
    "row_widths": 398.8,
    "column_bounds": 278.6,
    "row_histograms": 311.2
   },
   {
    "n": 10,
    "brute_force": 3253.8,
    "row_widths": 1628.4,
    "column_bounds": 664.2,
    "row_histograms": 812.2
   },
   {
    "n": 20,
    "brute_force": 26480.9,
    "row_widths": 8697.5,
    "column_bounds": 1988.4,
    "row_histograms": 2775
   },
   {
    "n": 50,
    "brute_force": 315394,
    "row_widths": 95474.5,
    "column_bounds": 11296,
    "row_histograms": 16774.2
   },
   {
    "n": 100,
    "brute_force": 1739373.9,
    "row_widths": 556763.4,
    "column_bounds": 41845.1,
    "row_histograms": 67118.6
   },
   {
    "n": 200,
    "brute_force": null,
    "row_widths": 2934979.4,
    "column_bounds": 161530.4,
    "row_histograms": 271840.5
   }
  ],
  "full": [
   {
    "n": 5,
    "brute_force": 414.9,
    "row_widths": 396.2,
    "column_bounds": 273.1,
    "row_histograms": 321.2
   },
   {
    "n": 10,
    "brute_force": 3170.1,
    "row_widths": 1529.1,
    "column_bounds": 648.3,
    "row_histograms": 730.8
   },
   {
    "n": 20,
    "brute_force": 34475.8,
    "row_widths": 8461.6,
    "column_bounds": 2043.8,
    "row_histograms": 2075.9
   },
   {
    "n": 50,
    "brute_force": 1120686.5,
    "row_widths": 117528.4,
    "column_bounds": 10612.2,
    "row_histograms": 11676.5
   },
   {
    "n": 100,
    "brute_force": 16264162.9,
    "row_widths": 895585.4,
    "column_bounds": 38523.7,
    "row_histograms": 43423.5
   },
   {
    "n": 200,
    "brute_force": null,
    "row_widths": 7330681.1,
    "column_bounds": 147590.8,
    "row_histograms": 167101.1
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
     "Histogram",
     "histogram.html"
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
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Nearest smaller element",
     "najblizi-manji.html"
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
     "Stack",
     "stek.html"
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
     "chain",
     "chain.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
