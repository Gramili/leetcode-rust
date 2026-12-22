// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_area(height: Vec<i32>) -> i32 {\n    let mut best = 0;\n\n    for left in 0..height.len() {\n        // Svaki par se gleda jednom: desna linija je uvek iza leve.\n        for right in left + 1..height.len() {\n            let width = (right - left) as i32;\n\n            // Voda se preliva preko niže linije, pa ona određuje visinu.\n            let level = height[left].min(height[right]);\n\n            best = best.max(width * level);\n        }\n    }\n\n    best\n}\n",
  "tallest_first": "use std::cmp::Reverse;\n\npub fn max_area(height: Vec<i32>) -> i32 {\n    // Sortiraju se položaji, a ne visine: položaj je potreban za širinu.\n    let mut order: Vec<usize> = (0..height.len()).collect();\n    order.sort_unstable_by_key(|&i| Reverse(height[i]));\n\n    // Krajnji položaji među do sada obrađenim linijama. Nijedna od njih\n    // nije niža od trenutne, pa je trenutna uvek ta koja ograničava vodu.\n    let (mut first, mut last) = (order[0], order[0]);\n    let mut best = 0;\n\n    for i in order {\n        first = first.min(i);\n        last = last.max(i);\n\n        // Najdalja obrađena linija je na jednom od dva kraja.\n        let width = (i - first).max(last - i) as i32;\n        best = best.max(width * height[i]);\n    }\n\n    best\n}\n",
  "two_pointers": "pub fn max_area(height: Vec<i32>) -> i32 {\n    // Najširi mogući par: prva i poslednja linija.\n    let (mut left, mut right) = (0, height.len() - 1);\n    let mut best = 0;\n\n    while left < right {\n        let (a, b) = (height[left], height[right]);\n        let width = (right - left) as i32;\n        best = best.max(width * a.min(b));\n\n        // Niža linija je sa ovim parom dala najviše što može: svaki drugi\n        // njen par je uži, a voda ni tada ne može da bude viša od nje.\n        // Zato se više ne gleda. Kod jednakih je svejedno koja ide.\n        if a < b {\n            left += 1;\n        } else {\n            right -= 1;\n        }\n    }\n\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 101.3,
    "tallest_first": 103.1,
    "two_pointers": 51
   },
   {
    "n": 30,
    "brute_force": 574.7,
    "tallest_first": 465.8,
    "two_pointers": 128.6
   },
   {
    "n": 100,
    "brute_force": 4656.5,
    "tallest_first": 1641.2,
    "two_pointers": 408.4
   },
   {
    "n": 300,
    "brute_force": 36533.2,
    "tallest_first": 5898.9,
    "two_pointers": 1151.9
   },
   {
    "n": 1000,
    "brute_force": 389809,
    "tallest_first": 22128.5,
    "two_pointers": 3754.2
   },
   {
    "n": 3000,
    "brute_force": 3450899.4,
    "tallest_first": 84658.9,
    "two_pointers": 11201.4
   },
   {
    "n": 10000,
    "brute_force": 38651416,
    "tallest_first": 394618.9,
    "two_pointers": 39536.2
   },
   {
    "n": 30000,
    "brute_force": null,
    "tallest_first": 1328281.5,
    "two_pointers": 111856.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "tallest_first": 4695760,
    "two_pointers": 372954.3
   }
  ],
  "rising": [
   {
    "n": 10,
    "brute_force": 101.6,
    "tallest_first": 143.2,
    "two_pointers": 52.6
   },
   {
    "n": 30,
    "brute_force": 576.4,
    "tallest_first": 187.3,
    "two_pointers": 128.7
   },
   {
    "n": 100,
    "brute_force": 4586.7,
    "tallest_first": 1677.2,
    "two_pointers": 407.8
   },
   {
    "n": 300,
    "brute_force": 36403.5,
    "tallest_first": 5812,
    "two_pointers": 1147.1
   },
   {
    "n": 1000,
    "brute_force": 388497.2,
    "tallest_first": 22169.8,
    "two_pointers": 3740.5
   },
   {
    "n": 3000,
    "brute_force": 3503347.6,
    "tallest_first": 76327.6,
    "two_pointers": 11219.7
   },
   {
    "n": 10000,
    "brute_force": 38381946.7,
    "tallest_first": 330597,
    "two_pointers": 37166.9
   },
   {
    "n": 30000,
    "brute_force": null,
    "tallest_first": 1131012.8,
    "two_pointers": 112199
   },
   {
    "n": 100000,
    "brute_force": null,
    "tallest_first": 3762726,
    "two_pointers": 369806.4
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ]
   ]
  ]
 ]
};
