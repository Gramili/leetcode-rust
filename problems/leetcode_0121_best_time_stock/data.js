// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let mut best = 0;\n\n    for (buy, &paid) in prices.iter().enumerate() {\n        // Prodaja je moguća samo posle kupovine.\n        for &sold in &prices[buy + 1..] {\n            best = best.max(sold - paid);\n        }\n    }\n    best\n}\n",
  "divide_conquer": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    /// Za deo niza vraća (najnižu cenu, najvišu cenu, najveću zaradu).\n    fn solve(part: &[i32]) -> (i32, i32, i32) {\n        if let [price] = *part {\n            // Jedan dan: kupiti i prodati se može samo po istoj ceni.\n            return (price, price, 0);\n        }\n        let (left, right) = part.split_at(part.len() / 2);\n        let (left_low, left_high, left_best) = solve(left);\n        let (right_low, right_high, right_best) = solve(right);\n        // Preko granice: najjeftinije levo, najskuplje desno.\n        let across = right_high - left_low;\n        let inside = left_best.max(right_best);\n        (\n            left_low.min(right_low),\n            left_high.max(right_high),\n            inside.max(across),\n        )\n    }\n    solve(&prices).2\n}\n",
  "kadane": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let mut best = 0;\n    // Najveća zarada kad se prodaje baš današnjeg dana.\n    let mut ending = 0;\n\n    for day in prices.windows(2) {\n        // Nastavi držanje uz današnju promenu, ili kupi juče iznova.\n        ending = (ending + day[1] - day[0]).max(0);\n        best = best.max(ending);\n    }\n    best\n}\n",
  "min_price": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let mut cheapest = i32::MAX;\n    let mut best = 0;\n\n    for &price in &prices {\n        // Prodaja danas, uz kupovinu najjeftinijeg ranijeg dana.\n        best = best.max(price - cheapest);\n        // Tek posle toga današnja cena postaje kandidat za kupovinu.\n        cheapest = cheapest.min(price);\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 66.1,
    "divide_conquer": 94,
    "kadane": 32.5,
    "min_price": 21.1
   },
   {
    "n": 30,
    "brute_force": 333.9,
    "divide_conquer": 278.9,
    "kadane": 61.5,
    "min_price": 42.9
   },
   {
    "n": 100,
    "brute_force": 2094.3,
    "divide_conquer": 913.8,
    "kadane": 134.8,
    "min_price": 119.2
   },
   {
    "n": 300,
    "brute_force": 14691.8,
    "divide_conquer": 2737.5,
    "kadane": 337.4,
    "min_price": 350.4
   },
   {
    "n": 1000,
    "brute_force": 141954.8,
    "divide_conquer": 9097,
    "kadane": 1063.8,
    "min_price": 1146.1
   },
   {
    "n": 3000,
    "brute_force": 1210164.7,
    "divide_conquer": 27386.9,
    "kadane": 3012.7,
    "min_price": 3423.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "divide_conquer": 91412,
    "kadane": 9883.1,
    "min_price": 11332
   },
   {
    "n": 30000,
    "brute_force": null,
    "divide_conquer": 272778,
    "kadane": 29038,
    "min_price": 33518.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 917984,
    "kadane": 95945.7,
    "min_price": 111485.8
   }
  ],
  "walk": [
   {
    "n": 10,
    "brute_force": 66.1,
    "divide_conquer": 94.1,
    "kadane": 35.4,
    "min_price": 21.1
   },
   {
    "n": 30,
    "brute_force": 334.9,
    "divide_conquer": 275.2,
    "kadane": 76,
    "min_price": 42.9
   },
   {
    "n": 100,
    "brute_force": 2097.5,
    "divide_conquer": 913.7,
    "kadane": 176.5,
    "min_price": 119.2
   },
   {
    "n": 300,
    "brute_force": 14628.6,
    "divide_conquer": 2733.4,
    "kadane": 427.6,
    "min_price": 351.1
   },
   {
    "n": 1000,
    "brute_force": 142182.9,
    "divide_conquer": 9098.7,
    "kadane": 1223.6,
    "min_price": 1145.7
   },
   {
    "n": 3000,
    "brute_force": 1209864.4,
    "divide_conquer": 27436.7,
    "kadane": 3365.7,
    "min_price": 3425
   },
   {
    "n": 10000,
    "brute_force": null,
    "divide_conquer": 91193.8,
    "kadane": 10521.9,
    "min_price": 11277.3
   },
   {
    "n": 30000,
    "brute_force": null,
    "divide_conquer": 273205.8,
    "kadane": 30458.6,
    "min_price": 33582.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 915504.8,
    "kadane": 99553.9,
    "min_price": 111510.1
   }
  ],
  "falling": [
   {
    "n": 10,
    "brute_force": 66.2,
    "divide_conquer": 94.2,
    "kadane": 21,
    "min_price": 21.2
   },
   {
    "n": 30,
    "brute_force": 333.2,
    "divide_conquer": 275.7,
    "kadane": 48.4,
    "min_price": 43
   },
   {
    "n": 100,
    "brute_force": 2098.6,
    "divide_conquer": 910.9,
    "kadane": 137.2,
    "min_price": 119.3
   },
   {
    "n": 300,
    "brute_force": 14706.1,
    "divide_conquer": 2731.8,
    "kadane": 389.5,
    "min_price": 351.1
   },
   {
    "n": 1000,
    "brute_force": 142047.9,
    "divide_conquer": 9080.1,
    "kadane": 1272.8,
    "min_price": 1146.4
   },
   {
    "n": 3000,
    "brute_force": 1208907.7,
    "divide_conquer": 27374.7,
    "kadane": 3789.2,
    "min_price": 3425.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "divide_conquer": 91001.7,
    "kadane": 12504,
    "min_price": 11306.7
   },
   {
    "n": 30000,
    "brute_force": null,
    "divide_conquer": 273109.8,
    "kadane": 37110.1,
    "min_price": 33592
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 915592,
    "kadane": 123075.4,
    "min_price": 111468.3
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Kadane's algorithm",
     "kadaneov-algoritam.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
