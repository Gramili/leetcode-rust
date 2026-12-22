// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "grid_cells": "pub fn compute_area(\n    ax1: i32,\n    ay1: i32,\n    ax2: i32,\n    ay2: i32,\n    bx1: i32,\n    by1: i32,\n    bx2: i32,\n    by2: i32,\n) -> i32 {\n    let rectangles = [[ax1, ay1, ax2, ay2], [bx1, by1, bx2, by2]];\n    let mut xs = [ax1, ax2, bx1, bx2];\n    let mut ys = [ay1, ay2, by1, by2];\n    xs.sort_unstable();\n    ys.sort_unstable();\n\n    let mut total = 0;\n    // Dve susedne ivice po x i dve po y zatvaraju jedno polje.\n    for x in xs.windows(2) {\n        for y in ys.windows(2) {\n            // Kroz polje ne prolazi nijedna ivica, pa je ono ili celo u\n            // pravougaoniku ili celo van njega.\n            let covered = rectangles.iter().any(|&[left, bottom, right, top]| {\n                left <= x[0] && x[1] <= right && bottom <= y[0] && y[1] <= top\n            });\n            // Pokriveno jednom ili dvaput, sabira se jednom. Kad se dve\n            // ivice poklope, polje je širine 0 i ne dodaje ništa.\n            if covered {\n                total += (x[1] - x[0]) * (y[1] - y[0]);\n            }\n        }\n    }\n    total\n}\n",
  "overlap": "pub fn compute_area(\n    ax1: i32,\n    ay1: i32,\n    ax2: i32,\n    ay2: i32,\n    bx1: i32,\n    by1: i32,\n    bx2: i32,\n    by2: i32,\n) -> i32 {\n    let area_a = (ax2 - ax1) * (ay2 - ay1);\n    let area_b = (bx2 - bx1) * (by2 - by1);\n\n    // Zajednički deo počinje na kasnijem početku, a završava se na ranijem\n    // kraju. Osa x i osa y nemaju veze jedna sa drugom.\n    let width = ax2.min(bx2) - ax1.max(bx1);\n    let height = ay2.min(by2) - ay1.max(by1);\n\n    // Negativna razlika je praznina između intervala, dakle presek je 0.\n    // Svaka se seče posebno, pre množenja: minus puta minus bi dalo plus.\n    let shared = width.max(0) * height.max(0);\n\n    area_a + area_b - shared\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "overlap": 6.35,
    "grid_cells": 21.18
   },
   {
    "n": 100,
    "overlap": 5.52,
    "grid_cells": 21.57
   },
   {
    "n": 1000,
    "overlap": 5.51,
    "grid_cells": 26.08
   },
   {
    "n": 10000,
    "overlap": 5.54,
    "grid_cells": 32.02
   }
  ],
  "apart": [
   {
    "n": 10,
    "overlap": 6.35,
    "grid_cells": 19.45
   },
   {
    "n": 100,
    "overlap": 5.58,
    "grid_cells": 18.8
   },
   {
    "n": 1000,
    "overlap": 5.47,
    "grid_cells": 18.73
   },
   {
    "n": 10000,
    "overlap": 5.54,
    "grid_cells": 18.76
   }
  ],
  "inside": [
   {
    "n": 10,
    "overlap": 6.35,
    "grid_cells": 19.18
   },
   {
    "n": 100,
    "overlap": 5.57,
    "grid_cells": 18.35
   },
   {
    "n": 1000,
    "overlap": 5.48,
    "grid_cells": 18.27
   },
   {
    "n": 10000,
    "overlap": 5.54,
    "grid_cells": 18.33
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Intervals",
     "intervali.html"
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
     "Coordinate compression",
     "sazimanje-koordinata.html"
    ],
    [
     "Inclusion-exclusion",
     "ukljucivanje-i-iskljucivanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
