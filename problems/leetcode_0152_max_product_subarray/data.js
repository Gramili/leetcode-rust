// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_product(nums: Vec<i32>) -> i32 {\n    let mut best = i32::MIN;\n\n    for start in 0..nums.len() {\n        // Proizvod dela od start do sadašnjeg mesta. Svaki sledeći se\n        // dobija jednim množenjem, a ne iz početka.\n        let mut product = 1;\n        for &x in &nums[start..] {\n            product *= x;\n            best = best.max(product);\n            // Posle nule su svi proizvodi nula, a nula je već uračunata.\n            if product == 0 {\n                break;\n            }\n        }\n    }\n    best\n}\n",
  "high_low": "pub fn max_product(nums: Vec<i32>) -> i32 {\n    let mut best = nums[0];\n    // Najveći i najmanji proizvod dela koji se završava na prethodnom\n    // mestu. Najmanji je potreban jer ga negativan broj pretvori u najveći.\n    let (mut high, mut low) = (nums[0], nums[0]);\n\n    for &x in &nums[1..] {\n        // Deo ili počinje baš ovde (samo x), ili nastavlja jedan od dva\n        // prethodna. Oba proizvoda se računaju pre bilo kakve izmene.\n        let (a, b) = (high * x, low * x);\n        high = x.max(a).max(b);\n        low = x.min(a).min(b);\n        best = best.max(high);\n    }\n    best\n}\n",
  "prefix_suffix": "pub fn max_product(nums: Vec<i32>) -> i32 {\n    // Najbolji deo uvek dodiruje bar jednu ivicu svog dela između nula:\n    // duži deo ima veći proizvod po apsolutnoj vrednosti, a znak se\n    // popravi tako što se sa jedne strane odseče do prvog negativnog.\n    // Zato su dovoljni proizvodi koji kreću od leve ili od desne ivice.\n    let (mut from_left, mut from_right) = (1, 1);\n    let mut best = i32::MIN;\n\n    for (&x, &y) in nums.iter().zip(nums.iter().rev()) {\n        // Posle nule deo kreće ispočetka: nula se zameni jedinicom.\n        from_left = if from_left == 0 { 1 } else { from_left } * x;\n        from_right = if from_right == 0 { 1 } else { from_right } * y;\n        best = best.max(from_left.max(from_right));\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 59.7,
    "high_low": 35.7,
    "prefix_suffix": 29.1
   },
   {
    "n": 30,
    "brute_force": 207.3,
    "high_low": 94.6,
    "prefix_suffix": 69.4
   },
   {
    "n": 100,
    "brute_force": 689.8,
    "high_low": 301.2,
    "prefix_suffix": 217.8
   },
   {
    "n": 300,
    "brute_force": 2088.9,
    "high_low": 902.8,
    "prefix_suffix": 626.6
   },
   {
    "n": 1000,
    "brute_force": 6967,
    "high_low": 2997.5,
    "prefix_suffix": 2057.7
   },
   {
    "n": 3000,
    "brute_force": 20892,
    "high_low": 8976.3,
    "prefix_suffix": 6150.4
   },
   {
    "n": 10000,
    "brute_force": 69615.2,
    "high_low": 30267.5,
    "prefix_suffix": 20457.6
   },
   {
    "n": 20000,
    "brute_force": 138728.6,
    "high_low": 60233.2,
    "prefix_suffix": 40782.7
   }
  ],
  "signs": [
   {
    "n": 10,
    "brute_force": 59.6,
    "high_low": 35.8,
    "prefix_suffix": 29.1
   },
   {
    "n": 30,
    "brute_force": 432.3,
    "high_low": 94.6,
    "prefix_suffix": 69.3
   },
   {
    "n": 100,
    "brute_force": 4773.8,
    "high_low": 301.8,
    "prefix_suffix": 217.8
   },
   {
    "n": 300,
    "brute_force": 39988.5,
    "high_low": 900.5,
    "prefix_suffix": 625.2
   },
   {
    "n": 1000,
    "brute_force": 306474.2,
    "high_low": 2997.7,
    "prefix_suffix": 2053.5
   },
   {
    "n": 3000,
    "brute_force": 1082375.4,
    "high_low": 8997.8,
    "prefix_suffix": 6136.4
   },
   {
    "n": 10000,
    "brute_force": 3740290,
    "high_low": 30281.9,
    "prefix_suffix": 20488.3
   },
   {
    "n": 20000,
    "brute_force": 7514347,
    "high_low": 60142.1,
    "prefix_suffix": 40689.9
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Kadane's algorithm",
     "kadaneov-algoritam.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
