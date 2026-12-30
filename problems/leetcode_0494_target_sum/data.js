// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "subset_count": "/// Vreme O(n · K), memorija O(K), gde je K zbir brojeva.\npub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {\n    let total: i32 = nums.iter().sum();\n    // Grupe sa plusom i minusom imaju zbirove (total + target) / 2 i\n    // (total - target) / 2. Broji se manja; ostatak je druga.\n    let twice = total - target.abs();\n    // cilj je predaleko, ili bi grupa imala polovičan zbir\n    if twice < 0 || twice % 2 != 0 {\n        return 0;\n    }\n    let goal = (twice / 2) as usize;\n\n    // ways[s]: na koliko načina dosadašnji brojevi daju zbir s\n    let mut ways = vec![0; goal + 1];\n    ways[0] = 1;\n    let mut before = ways.clone();\n    for num in nums {\n        // Čita se samo stanje pre ovog broja, pa ne može da uđe dvaput.\n        // Nula dodaje svako polje samom sebi: ona ima dva znaka.\n        let shifted = ways.iter_mut().skip(num as usize);\n        for (now, old) in shifted.zip(&before) {\n            *now += old;\n        }\n        before.copy_from_slice(&ways);\n    }\n    ways[goal]\n}\n",
  "sum_map": "use std::collections::HashMap;\n\n/// Vreme O(n · K), gde je K zbir brojeva: toliko ima različitih ključeva.\npub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {\n    // pre prvog broja postoji jedan način: prazan zbir\n    let mut ways = HashMap::from([(0, 1)]);\n    for num in nums {\n        // nova mapa, jer svaki broj mora da dobije znak\n        let mut next = HashMap::with_capacity(ways.len() * 2);\n        for (sum, count) in ways {\n            // više puteva do istog zbira se sabira\n            *next.entry(sum + num).or_insert(0) += count;\n            *next.entry(sum - num).or_insert(0) += count;\n        }\n        ways = next;\n    }\n    // cilj do kog se nije stiglo nije ni u mapi\n    ways.get(&target).copied().unwrap_or(0)\n}\n",
  "try_signs": "/// Vreme O(2ⁿ): svaki broj udvostruči posao.\npub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {\n    /// Na koliko načina brojevi iz `rest` mogu da daju tačno `need`.\n    fn count(rest: &[i32], need: i32) -> i32 {\n        let Some((&num, rest)) = rest.split_first() else {\n            // brojeva više nema: uspelo je samo ako ništa ne fali\n            return i32::from(need == 0);\n        };\n        // sa plusom fali za num manje, a sa minusom za num više\n        count(rest, need - num) + count(rest, need + num)\n    }\n    count(&nums, target)\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 1,
    "try_signs": 46.3,
    "sum_map": 187.7,
    "subset_count": 104.3,
    "plus_group": 309.4,
    "one_row": 75,
    "capped": 108.2,
    "memo": 326.3,
    "halves": 122.5
   },
   {
    "n": 3,
    "try_signs": 66.7,
    "sum_map": 516.5,
    "subset_count": 311.4,
    "plus_group": 574.5,
    "one_row": 441.6,
    "capped": 327,
    "memo": 708.8,
    "halves": 187.4
   },
   {
    "n": 5,
    "try_signs": 146.6,
    "sum_map": 1672.9,
    "subset_count": 535.9,
    "plus_group": 847.4,
    "one_row": 1417,
    "capped": 474.3,
    "memo": 1765,
    "halves": 296.3
   },
   {
    "n": 10,
    "try_signs": 3668.2,
    "sum_map": 37533.5,
    "subset_count": 1130.2,
    "plus_group": 1511.9,
    "one_row": 5012.7,
    "capped": 898,
    "memo": 10832.7,
    "halves": 1003.8
   },
   {
    "n": 15,
    "try_signs": 115291.4,
    "sum_map": 194159,
    "subset_count": 1770.3,
    "plus_group": 2184.9,
    "one_row": 9220.6,
    "capped": 1412.4,
    "memo": 56864.9,
    "halves": 5571.4
   },
   {
    "n": 20,
    "try_signs": 3696203.2,
    "sum_map": 346215.4,
    "subset_count": 2521.4,
    "plus_group": 3057.2,
    "one_row": 13798.7,
    "capped": 2051.9,
    "memo": 104547.3,
    "halves": 28430.8
   }
  ],
  "small": [
   {
    "n": 1,
    "try_signs": 46,
    "sum_map": 189.4,
    "subset_count": 106,
    "plus_group": 111.5,
    "one_row": 76.7,
    "capped": 108.8,
    "memo": 82,
    "halves": 123.3
   },
   {
    "n": 3,
    "try_signs": 66.4,
    "sum_map": 468.3,
    "subset_count": 136.2,
    "plus_group": 156,
    "one_row": 98.9,
    "capped": 138.4,
    "memo": 134,
    "halves": 198.3
   },
   {
    "n": 5,
    "try_signs": 154.9,
    "sum_map": 1175.4,
    "subset_count": 177.8,
    "plus_group": 200.7,
    "one_row": 142.2,
    "capped": 179.5,
    "memo": 289.6,
    "halves": 304.6
   },
   {
    "n": 10,
    "try_signs": 3652.7,
    "sum_map": 5398.6,
    "subset_count": 281.9,
    "plus_group": 302.5,
    "one_row": 307.3,
    "capped": 284.2,
    "memo": 1540.3,
    "halves": 966.3
   },
   {
    "n": 15,
    "try_signs": 114649.8,
    "sum_map": 12852.8,
    "subset_count": 373.4,
    "plus_group": 409.2,
    "one_row": 564.7,
    "capped": 379,
    "memo": 3532.2,
    "halves": 3748.5
   },
   {
    "n": 20,
    "try_signs": 3860566.8,
    "sum_map": 23503.3,
    "subset_count": 738.7,
    "plus_group": 777.4,
    "one_row": 1209.2,
    "capped": 742.5,
    "memo": 6424,
    "halves": 13981.9
   }
  ],
  "far": [
   {
    "n": 1,
    "try_signs": 46.4,
    "sum_map": 187.3,
    "subset_count": 105.3,
    "plus_group": 457.4,
    "one_row": 74.5,
    "capped": 108.1,
    "memo": 327.4,
    "halves": 117.7
   },
   {
    "n": 3,
    "try_signs": 68.2,
    "sum_map": 502.5,
    "subset_count": 113.6,
    "plus_group": 955.1,
    "one_row": 76.9,
    "capped": 116.4,
    "memo": 714,
    "halves": 178.8
   },
   {
    "n": 5,
    "try_signs": 164,
    "sum_map": 1696.7,
    "subset_count": 130.8,
    "plus_group": 1465.1,
    "one_row": 88.7,
    "capped": 135.9,
    "memo": 1741.5,
    "halves": 268.7
   },
   {
    "n": 10,
    "try_signs": 3624.3,
    "sum_map": 37511.6,
    "subset_count": 131,
    "plus_group": 2678.9,
    "one_row": 75.4,
    "capped": 135.9,
    "memo": 10785.2,
    "halves": 806.2
   },
   {
    "n": 15,
    "try_signs": 115087.3,
    "sum_map": 191276,
    "subset_count": 159,
    "plus_group": 3922.6,
    "one_row": 89.2,
    "capped": 163.1,
    "memo": 56397.9,
    "halves": 4289.2
   },
   {
    "n": 20,
    "try_signs": 3682689.5,
    "sum_map": 344376.3,
    "subset_count": 428,
    "plus_group": 5625.2,
    "one_row": 341.1,
    "capped": 434.6,
    "memo": 104391.9,
    "halves": 23246.1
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
    ],
    [
     "Subsets",
     "podskupovi.html"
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
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Parity",
     "parnost.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "HashMap",
     "hashmap.html"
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
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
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
