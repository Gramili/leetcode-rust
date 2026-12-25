// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "crossings": "/// Mesto susreta se i ne traži: broje se samo prelasci preko linija.\npub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {\n    /// Preko svake linije prelazi ona strana na kojoj je manje kuća.\n    fn crossings(counts: &[i32], homes: i32) -> i32 {\n        let mut before = 0;\n        let mut total = 0;\n        for count in counts {\n            before += count;\n            // Iza poslednjeg nema nikoga, pa tu dodaje nulu.\n            total += before.min(homes - before);\n        }\n        total\n    }\n\n    let mut in_row = vec![0; grid.len()];\n    let mut in_col = vec![0; grid[0].len()];\n    for (row, row_count) in grid.iter().zip(&mut in_row) {\n        // Polje je 1 ili 0, pa je zbir reda broj kuća u njemu.\n        *row_count = row.iter().sum();\n        // Kolone se broje usput, i dalje čitajući red po red.\n        for (cell, col_count) in row.iter().zip(&mut in_col) {\n            *col_count += cell;\n        }\n    }\n    let homes = in_row.iter().sum();\n    crossings(&in_row, homes) + crossings(&in_col, homes)\n}\n",
  "every_cell": "/// Zbir koraka od svih kuća do svakog polja, i najmanji od njih.\npub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {\n    // Spisak kuća: prazna polja ne hodaju nikud.\n    let mut homes = Vec::new();\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            if cell == 1 {\n                homes.push((r as i32, c as i32));\n            }\n        }\n    }\n    let mut best = i32::MAX;\n    for r in 0..grid.len() as i32 {\n        for c in 0..grid[0].len() as i32 {\n            // Put po tabeli: razlika redova plus razlika kolona.\n            let steps = |&(y, x): &(i32, i32)| (y - r).abs() + (x - c).abs();\n            let total = homes.iter().map(steps).sum::<i32>();\n            best = best.min(total);\n        }\n    }\n    best\n}\n",
  "medians": "/// Mesto susreta je u srednjem redu i srednjoj koloni svih kuća.\npub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {\n    /// Zbir udaljenosti svih brojeva od srednjeg po veličini.\n    fn to_median(places: &mut [i32]) -> i32 {\n        let half = places.len() / 2;\n        // Na mesto half dolazi srednji; ceo niz ne mora da se uredi.\n        let (_, &mut median, _) = places.select_nth_unstable(half);\n        places.iter().map(|p| (p - median).abs()).sum()\n    }\n\n    // Kuća je dva nezavisna broja, i svaki ide u svoj spisak.\n    let (mut rows, mut cols) = (Vec::new(), Vec::new());\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            if cell == 1 {\n                rows.push(r as i32);\n                cols.push(c as i32);\n            }\n        }\n    }\n    to_median(&mut rows) + to_median(&mut cols)\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 5,
    "every_cell": 237.3,
    "medians": 174.7,
    "crossings": 159.8,
    "sorting": 164.2
   },
   {
    "n": 10,
    "every_cell": 671.3,
    "medians": 283,
    "crossings": 271.3,
    "sorting": 291.4
   },
   {
    "n": 50,
    "every_cell": 13210.4,
    "medians": 2704.1,
    "crossings": 1879.9,
    "sorting": 3017.2
   },
   {
    "n": 100,
    "every_cell": 49336.1,
    "medians": 8108.1,
    "crossings": 4677.5,
    "sorting": 8835.7
   },
   {
    "n": 200,
    "every_cell": 188060.2,
    "medians": 27245.5,
    "crossings": 12516.7,
    "sorting": 28515.6
   }
  ],
  "tenth": [
   {
    "n": 5,
    "every_cell": 387.6,
    "medians": 273.1,
    "crossings": 160,
    "sorting": 276.6
   },
   {
    "n": 10,
    "every_cell": 1634.4,
    "medians": 693.7,
    "crossings": 272.3,
    "sorting": 673.5
   },
   {
    "n": 50,
    "every_cell": 317216.8,
    "medians": 7066.9,
    "crossings": 1857.1,
    "sorting": 8725.4
   },
   {
    "n": 100,
    "every_cell": 4817312,
    "medians": 21771.5,
    "crossings": 4720,
    "sorting": 31000.3
   },
   {
    "n": 200,
    "every_cell": 75923128,
    "medians": 77067,
    "crossings": 12675.4,
    "sorting": 113227.9
   }
  ],
  "half": [
   {
    "n": 5,
    "every_cell": 662.2,
    "medians": 581.5,
    "crossings": 160.4,
    "sorting": 566.9
   },
   {
    "n": 10,
    "every_cell": 3871,
    "medians": 1524,
    "crossings": 272.3,
    "sorting": 1641.6
   },
   {
    "n": 50,
    "every_cell": 1553766.1,
    "medians": 18822.2,
    "crossings": 1836.1,
    "sorting": 26450
   },
   {
    "n": 100,
    "every_cell": 25794950.5,
    "medians": 68828.4,
    "crossings": 4695,
    "sorting": 91904.7
   },
   {
    "n": 200,
    "every_cell": 384936793,
    "medians": 267898.1,
    "crossings": 12739.2,
    "sorting": 385278.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Median",
     "medijana.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
