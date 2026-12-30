// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Poziva je bar koliko i rasporeda, a njih ume da bude dve milijarde.\npub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {\n    fn count(nums: &[i32], rest: i32) -> i32 {\n        // Zbir je pogođen, i to je jedan gotov raspored.\n        if rest == 0 {\n            return 1;\n        }\n        let mut total = 0;\n        for &x in nums {\n            // Uvek se kreće od prvog broja, pa su 1, 3 i 3, 1 različiti.\n            if x <= rest {\n                total += count(nums, rest - x);\n            }\n        }\n        total\n    }\n\n    count(&nums, target)\n}\n",
  "memo": "/// Računaju se samo ostaci do kojih se od cilja zaista stiže.\npub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {\n    fn count(nums: &[i32], rest: usize, known: &mut [Option<i32>]) -> i32 {\n        if let Some(ways) = known[rest] {\n            return ways;\n        }\n        let mut total = 0;\n        for &x in nums {\n            let x = x as usize;\n            if x <= rest {\n                // Ostatak do kog se stigne nema više rasporeda od cilja,\n                // pa ovaj zbir uvek staje u i32.\n                total += count(nums, rest - x, known);\n            }\n        }\n        known[rest] = Some(total);\n        total\n    }\n\n    let target = target as usize;\n    let mut known = vec![None; target + 1];\n    // Prazan ostatak ima jedan raspored: ne dodati ništa.\n    known[0] = Some(1);\n    count(&nums, target, &mut known)\n}\n",
  "table": "/// `ways[s]` je broj rasporeda sa zbirom s, po modulu 2 na 32.\npub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {\n    let target = target as usize;\n    let mut nums = nums;\n    // Od manjeg ka većem: posle prvog koji ne staje ne staje nijedan.\n    nums.sort_unstable();\n    let mut ways = vec![0_i32; target + 1];\n    // Prazan raspored ima zbir nula, i jedini je takav.\n    ways[0] = 1;\n    // Zbir je u spoljnoj petlji: na svako mesto sme svaki broj.\n    for sum in 0..target {\n        let count = ways[sum];\n        // Do ovog zbira se ne stiže, pa nema šta da se prenese dalje.\n        if count == 0 {\n            continue;\n        }\n        for &x in &nums {\n            let Some(slot) = ways.get_mut(sum + x as usize) else {\n                break;\n            };\n            // Zbir koji ne učestvuje u odgovoru sme da se prelije.\n            *slot = slot.wrapping_add(count);\n        }\n    }\n    ways[target]\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 10,
    "backtracking": 7880.5,
    "memo": 404,
    "table": 161.8,
    "pull": 199.9,
    "unsorted": 160
   },
   {
    "n": 20,
    "backtracking": 102902.9,
    "memo": 1616.3,
    "table": 330.1,
    "pull": 981.8,
    "unsorted": 600.8
   },
   {
    "n": 30,
    "backtracking": 600358.9,
    "memo": 3137.2,
    "table": 501.4,
    "pull": 1993.1,
    "unsorted": 1560.7
   },
   {
    "n": 100,
    "backtracking": 575682601,
    "memo": 25230.3,
    "table": 3726.1,
    "pull": 15868.4,
    "unsorted": 13405
   },
   {
    "n": 300,
    "backtracking": null,
    "memo": 122736.9,
    "table": 19102.2,
    "pull": 75452.4,
    "unsorted": 53803.8
   },
   {
    "n": 1000,
    "backtracking": null,
    "memo": 313604.7,
    "table": 49103,
    "pull": 202869.8,
    "unsorted": 121433.3
   }
  ],
  "few": [
   {
    "n": 10,
    "backtracking": 192.8,
    "memo": 114.7,
    "table": 80.6,
    "pull": 104.1,
    "unsorted": 84.8
   },
   {
    "n": 20,
    "backtracking": 284.7,
    "memo": 158.2,
    "table": 92,
    "pull": 157.1,
    "unsorted": 98.1
   },
   {
    "n": 30,
    "backtracking": 121.1,
    "memo": 156.2,
    "table": 108.9,
    "pull": 218.4,
    "unsorted": 117.2
   },
   {
    "n": 100,
    "backtracking": 157.6,
    "memo": 189.4,
    "table": 212.7,
    "pull": 560.9,
    "unsorted": 222.5
   },
   {
    "n": 300,
    "backtracking": 130.2,
    "memo": 285.5,
    "table": 487.5,
    "pull": 1507.2,
    "unsorted": 498.6
   },
   {
    "n": 1000,
    "backtracking": 143.5,
    "memo": 377.4,
    "table": 1166.7,
    "pull": 4602.6,
    "unsorted": 1177.2
   }
  ],
  "none": [
   {
    "n": 10,
    "backtracking": 156,
    "memo": 114.7,
    "table": 84.2,
    "pull": 122.9,
    "unsorted": 86.2
   },
   {
    "n": 20,
    "backtracking": 5708.1,
    "memo": 397.2,
    "table": 152.5,
    "pull": 423.1,
    "unsorted": 156.6
   },
   {
    "n": 30,
    "backtracking": 170980.1,
    "memo": 1021,
    "table": 243.6,
    "pull": 1051.8,
    "unsorted": 302.7
   },
   {
    "n": 100,
    "backtracking": null,
    "memo": 9633.4,
    "table": 1566.7,
    "pull": 9309.5,
    "unsorted": 4065.1
   },
   {
    "n": 300,
    "backtracking": null,
    "memo": 65135.7,
    "table": 5904.9,
    "pull": 58972.5,
    "unsorted": 8515.9
   },
   {
    "n": 1000,
    "backtracking": null,
    "memo": 232449,
    "table": 44413,
    "pull": 203897.2,
    "unsorted": 90459.9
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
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
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
