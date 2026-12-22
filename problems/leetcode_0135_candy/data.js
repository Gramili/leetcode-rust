// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn candy(ratings: Vec<i32>) -> i32 {\n    let n = ratings.len();\n    let mut candies = vec![1; n];\n\n    let mut changed = true;\n    while changed {\n        changed = false;\n        for i in 0..n {\n            // Najmanje koliko mora da dobije zbog suseda sa manjom ocenom.\n            let mut need = candies[i];\n            if i > 0 && ratings[i] > ratings[i - 1] {\n                need = need.max(candies[i - 1] + 1);\n            }\n            if i + 1 < n && ratings[i] > ratings[i + 1] {\n                need = need.max(candies[i + 1] + 1);\n            }\n            // Dete dobija samo koliko pravilo traži, i ništa ne oduzima.\n            if need > candies[i] {\n                candies[i] = need;\n                changed = true;\n            }\n        }\n    }\n    candies.iter().sum()\n}\n",
  "by_rating": "pub fn candy(ratings: Vec<i32>) -> i32 {\n    let n = ratings.len();\n    // Mesta poređana po oceni, od najniže.\n    let mut order: Vec<usize> = (0..n).collect();\n    order.sort_unstable_by_key(|&i| ratings[i]);\n\n    let mut candies = vec![1; n];\n    for i in order {\n        // Sused sa manjom ocenom je već obrađen, i njegov broj je konačan.\n        if i > 0 && ratings[i - 1] < ratings[i] {\n            candies[i] = candies[i].max(candies[i - 1] + 1);\n        }\n        if i + 1 < n && ratings[i + 1] < ratings[i] {\n            candies[i] = candies[i].max(candies[i + 1] + 1);\n        }\n    }\n    candies.iter().sum()\n}\n",
  "slopes": "use std::cmp::Ordering;\n\npub fn candy(ratings: Vec<i32>) -> i32 {\n    // Prvo dete dobija jednu bombonu.\n    let mut total = 1;\n    // Dužina sadašnjeg uspona i pada, i visina vrha pre pada.\n    let (mut up, mut down, mut peak) = (0, 0, 0);\n\n    for pair in ratings.windows(2) {\n        match pair[1].cmp(&pair[0]) {\n            Ordering::Greater => {\n                // Na usponu svako dobije jednu više od prethodnog.\n                up += 1;\n                peak = up;\n                down = 0;\n                total += up + 1;\n            }\n            Ordering::Equal => {\n                // Jednaki susedi ne zavise jedan od drugog: sve iz početka.\n                (up, down, peak) = (0, 0, 0);\n                total += 1;\n            }\n            Ordering::Less => {\n                // Novo dete na dnu pada dobija 1, a svi pre njega na padu\n                // po jednu više. Vrh raste tek kad ga pad prestigne.\n                up = 0;\n                down += 1;\n                total += down + i32::from(down > peak);\n            }\n        }\n    }\n    total\n}\n",
  "two_passes": "pub fn candy(ratings: Vec<i32>) -> i32 {\n    let n = ratings.len();\n    let mut candies = vec![1; n];\n\n    // Sleva: svako ko je bolji od levog suseda dobije jednu više od njega.\n    for i in 1..n {\n        if ratings[i] > ratings[i - 1] {\n            candies[i] = candies[i - 1] + 1;\n        }\n    }\n    // Zdesna: isto za desnog suseda, ali bez kvarenja onoga sleva.\n    let mut total = candies[n - 1];\n    for i in (0..n - 1).rev() {\n        if ratings[i] > ratings[i + 1] {\n            candies[i] = candies[i].max(candies[i + 1] + 1);\n        }\n        total += candies[i];\n    }\n    total\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 213.2,
    "by_rating": 303.3,
    "two_passes": 98,
    "slopes": 64.1
   },
   {
    "n": 30,
    "brute_force": 692.7,
    "by_rating": 1077.7,
    "two_passes": 274.8,
    "slopes": 163.1
   },
   {
    "n": 100,
    "brute_force": 2388.8,
    "by_rating": 3812,
    "two_passes": 813.1,
    "slopes": 511.3
   },
   {
    "n": 300,
    "brute_force": 7374.4,
    "by_rating": 11946.8,
    "two_passes": 2367.1,
    "slopes": 1510.8
   },
   {
    "n": 1000,
    "brute_force": 27296.5,
    "by_rating": 42255.4,
    "two_passes": 8002.9,
    "slopes": 4994.2
   },
   {
    "n": 3000,
    "brute_force": 95093.6,
    "by_rating": 134692.8,
    "two_passes": 24731.9,
    "slopes": 14982.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "by_rating": 495665.5,
    "two_passes": 90451.7,
    "slopes": 49899.2
   },
   {
    "n": 20000,
    "brute_force": null,
    "by_rating": 1031802,
    "two_passes": 181316.6,
    "slopes": 99670.2
   }
  ],
  "hills": [
   {
    "n": 10,
    "brute_force": 299.3,
    "by_rating": 187.2,
    "two_passes": 62.9,
    "slopes": 31.7
   },
   {
    "n": 30,
    "brute_force": 2378.1,
    "by_rating": 354.6,
    "two_passes": 143.9,
    "slopes": 80.8
   },
   {
    "n": 100,
    "brute_force": 14596.6,
    "by_rating": 2848.1,
    "two_passes": 397.6,
    "slopes": 233.2
   },
   {
    "n": 300,
    "brute_force": 58903.3,
    "by_rating": 10904.8,
    "two_passes": 1096,
    "slopes": 672.6
   },
   {
    "n": 1000,
    "brute_force": 228525.8,
    "by_rating": 39762.2,
    "two_passes": 3566,
    "slopes": 2220.9
   },
   {
    "n": 3000,
    "brute_force": 725357,
    "by_rating": 122034.8,
    "two_passes": 10600.3,
    "slopes": 6637.5
   },
   {
    "n": 10000,
    "brute_force": null,
    "by_rating": 403025.6,
    "two_passes": 35601,
    "slopes": 21954.1
   },
   {
    "n": 20000,
    "brute_force": null,
    "by_rating": 798159.5,
    "two_passes": 96146.3,
    "slopes": 43781
   }
  ],
  "few": [
   {
    "n": 10,
    "brute_force": 208,
    "by_rating": 278.3,
    "two_passes": 109.6,
    "slopes": 71.5
   },
   {
    "n": 30,
    "brute_force": 584.6,
    "by_rating": 862.2,
    "two_passes": 260.1,
    "slopes": 184.7
   },
   {
    "n": 100,
    "brute_force": 1926.4,
    "by_rating": 2037.7,
    "two_passes": 765.1,
    "slopes": 576.6
   },
   {
    "n": 300,
    "brute_force": 5658.4,
    "by_rating": 4752.2,
    "two_passes": 2214.8,
    "slopes": 1701.9
   },
   {
    "n": 1000,
    "brute_force": 18607.7,
    "by_rating": 14964.4,
    "two_passes": 7304.8,
    "slopes": 5652.2
   },
   {
    "n": 3000,
    "brute_force": 56708.3,
    "by_rating": 43961.5,
    "two_passes": 21977.3,
    "slopes": 16907.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "by_rating": 148798.2,
    "two_passes": 86098.4,
    "slopes": 56203.9
   },
   {
    "n": 20000,
    "brute_force": null,
    "by_rating": 315728.4,
    "two_passes": 171079.4,
    "slopes": 112344.7
   }
  ],
  "falling": [
   {
    "n": 10,
    "brute_force": 309.6,
    "by_rating": 186.4,
    "two_passes": 62.3,
    "slopes": 31
   },
   {
    "n": 30,
    "brute_force": 2653.1,
    "by_rating": 236.9,
    "two_passes": 144.3,
    "slopes": 78.6
   },
   {
    "n": 100,
    "brute_force": 25605.3,
    "by_rating": 850.7,
    "two_passes": 418.6,
    "slopes": 218
   },
   {
    "n": 300,
    "brute_force": 219104.4,
    "by_rating": 2357.8,
    "two_passes": 1198.3,
    "slopes": 623.1
   },
   {
    "n": 1000,
    "brute_force": 2379364.2,
    "by_rating": 7654.2,
    "two_passes": 3894.1,
    "slopes": 2044.8
   },
   {
    "n": 3000,
    "brute_force": 21294729.3,
    "by_rating": 22726,
    "two_passes": 11577.2,
    "slopes": 6119.1
   },
   {
    "n": 10000,
    "brute_force": null,
    "by_rating": 78452.9,
    "two_passes": 51407.6,
    "slopes": 20654.6
   },
   {
    "n": 20000,
    "brute_force": null,
    "by_rating": 175613.1,
    "two_passes": 102459.1,
    "slopes": 40863.2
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "match",
     "match.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
