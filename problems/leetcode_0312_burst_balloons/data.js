// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_orders": "/// Posle svakog pucanja susedi se spoje, i zadatak je isti, samo kraći.\npub fn max_coins(nums: Vec<i32>) -> i32 {\n    fn best(balloons: &mut Vec<i32>) -> i32 {\n        let mut most = 0;\n        for i in 0..balloons.len() {\n            // pre prvog i iza poslednjeg se računa kao da stoji 1\n            let before = if i == 0 { 1 } else { balloons[i - 1] };\n            let after = balloons.get(i + 1).copied().unwrap_or(1);\n            let x = balloons.remove(i);\n            most = most.max(before * x * after + best(balloons));\n            // vrati ga na mesto, da bi sledeći probao iz istog stanja\n            balloons.insert(i, x);\n        }\n        most\n    }\n\n    let mut balloons = nums;\n    best(&mut balloons)\n}\n",
  "last_balloon": "/// `best[left][right]` je najviše za balone strogo između ta dva mesta.\npub fn max_coins(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    // po jedna jedinica sa obe strane: krajevi više nisu poseban slučaj\n    let mut row = vec![1; n + 2];\n    row[1..=n].copy_from_slice(&nums);\n\n    let mut best = vec![vec![0; n + 2]; n + 2];\n    // unazad po levoj granici: delovi desno od nje su tada već gotovi\n    for left in (0..n).rev() {\n        for right in left + 2..n + 2 {\n            let mut most = 0;\n            for last in left + 1..right {\n                // kad on puca, između granica nema više nikog drugog\n                let coins = row[left] * row[last] * row[right];\n                let parts = best[left][last] + best[last][right];\n                most = most.max(coins + parts);\n            }\n            best[left][right] = most;\n        }\n    }\n    best[0][n + 1]\n}\n",
  "subsets": "/// Bit i u broju `set` kaže da balon i još nije pukao.\npub fn max_coins(nums: Vec<i32>) -> i32 {\n    let mut best = vec![0; 1 << nums.len()];\n    // skup bez jednog balona je manji broj, pa je već izračunat\n    for set in 1..best.len() {\n        for i in 0..nums.len() {\n            if set & (1 << i) == 0 {\n                continue;\n            }\n            // najbliži preostali sa obe strane; ako ga nema, računa se 1\n            let lower = set & ((1 << i) - 1);\n            let upper = set >> (i + 1);\n            let before = match lower {\n                0 => 1,\n                _ => nums[lower.ilog2() as usize],\n            };\n            let after = match upper {\n                0 => 1,\n                _ => nums[i + 1 + upper.trailing_zeros() as usize],\n            };\n            let coins = before * nums[i] * after + best[set ^ (1 << i)];\n            best[set] = best[set].max(coins);\n        }\n    }\n    best[best.len() - 1]\n}\n"
 },
 "bench": {
  "n": [
   {
    "n": 1,
    "all_orders": 28.4,
    "subsets": 51.5,
    "last_balloon": 129.1,
    "memo": 136.1,
    "by_rows": 150.1
   },
   {
    "n": 3,
    "all_orders": 142.4,
    "subsets": 101.5,
    "last_balloon": 189.6,
    "memo": 273.6,
    "by_rows": 237.3
   },
   {
    "n": 5,
    "all_orders": 2955.1,
    "subsets": 507.8,
    "last_balloon": 315.2,
    "memo": 696.9,
    "by_rows": 377
   },
   {
    "n": 8,
    "all_orders": 988068.8,
    "subsets": 5470.9,
    "last_balloon": 539.7,
    "memo": 1610.9,
    "by_rows": 717.4
   },
   {
    "n": 10,
    "all_orders": 88859259,
    "subsets": 59572,
    "last_balloon": 810.8,
    "memo": 2723.1,
    "by_rows": 1063.5
   },
   {
    "n": 20,
    "all_orders": null,
    "subsets": 89916396,
    "last_balloon": 3285.1,
    "memo": 16256.6,
    "by_rows": 3665.3
   },
   {
    "n": 100,
    "all_orders": null,
    "subsets": null,
    "last_balloon": 264257.7,
    "memo": 1628572.3,
    "by_rows": 148622.9
   },
   {
    "n": 300,
    "all_orders": null,
    "subsets": null,
    "last_balloon": 6781466,
    "memo": 42499136,
    "by_rows": 2818377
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ]
   ]
  ]
 ]
};
