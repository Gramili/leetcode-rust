// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_plan": "/// Prva kuća se ili preskoči, ili uzme zajedno sa preskokom sledeće.\npub fn rob(nums: Vec<i32>) -> i32 {\n    /// Najveći zbir koji može da se uzme iz ovih kuća.\n    fn best(houses: &[i32]) -> i32 {\n        match houses {\n            [] => 0,\n            // poslednja kuća nema suseda koji bi smetao\n            [value] => *value,\n            [value, next @ ..] => {\n                let skip = best(next);\n                // uz prvu kuću otpada druga, pa se nastavlja od treće\n                let take = value + best(&next[1..]);\n                skip.max(take)\n            }\n        }\n    }\n    best(&nums)\n}\n",
  "halves": "/// Na šavu dve polovine smetaju jedna drugoj samo ivičnim kućama. Zato se\n/// za svaki deo čuvaju četiri zbira: sme li ili ne sme da se uzme njegova\n/// prva, i sme li ili ne sme njegova poslednja kuća.\npub fn rob(nums: Vec<i32>) -> i32 {\n    /// `sums[f][l]`: f = 1 znači da prva kuća sme da se uzme, a l = 1 da\n    /// sme poslednja. Sme, a ne mora.\n    fn solve(part: &[i32]) -> [[i32; 2]; 2] {\n        match part {\n            [] => return [[0, 0], [0, 0]],\n            // jedina kuća je i prva i poslednja, pa trebaju obe dozvole\n            [value] => return [[0, 0], [0, *value]],\n            _ => {}\n        }\n        let (left, right) = part.split_at(part.len() / 2);\n        let (a, b) = (solve(left), solve(right));\n        // od dve kuće na šavu sme ili leva ili desna\n        let join = |f: usize, l: usize| {\n            let left_may = a[f][1] + b[0][l];\n            let right_may = a[f][0] + b[1][l];\n            left_may.max(right_may)\n        };\n        [[join(0, 0), join(0, 1)], [join(1, 0), join(1, 1)]]\n    }\n    solve(&nums)[1][1]\n}\n",
  "memo": "/// Pitanje je određeno samo mestom od kog se nastavlja, pa ih je n.\npub fn rob(nums: Vec<i32>) -> i32 {\n    /// Najveći zbir od kuće `i` do kraja ulice.\n    fn best(nums: &[i32], i: usize, known: &mut [Option<i32>]) -> i32 {\n        if i >= nums.len() {\n            return 0; // iza poslednje kuće nema šta da se uzme\n        }\n        // None znači „nije računato“; nula je moguć odgovor\n        if let Some(sum) = known[i] {\n            return sum;\n        }\n        let skip = best(nums, i + 1, known);\n        let take = nums[i] + best(nums, i + 2, known);\n        let sum = skip.max(take);\n        known[i] = Some(sum);\n        sum\n    }\n    let mut known = vec![None; nums.len()];\n    best(&nums, 0, &mut known)\n}\n",
  "two_sums": "/// Ulica se gradi kuću po kuću. Nova kuća se ili preskoči, pa ostaje\n/// dosadašnji zbir, ili uzme uz zbir koji ne dira njenog suseda.\npub fn rob(nums: Vec<i32>) -> i32 {\n    // best: najviše iz svih dosadašnjih kuća\n    // before: isto to, ali bez poslednje od njih\n    let (mut before, mut best) = (0, 0);\n    for value in nums {\n        // desna strana se izračuna cela, pa tek onda upiše\n        (before, best) = (best, best.max(before + value));\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "every_plan": 39.9,
    "memo": 85.6,
    "halves": 54.6,
    "two_sums": 13.8
   },
   {
    "n": 10,
    "every_plan": 362.9,
    "memo": 129.4,
    "halves": 108.5,
    "two_sums": 18.2
   },
   {
    "n": 20,
    "every_plan": 43952.9,
    "memo": 262.1,
    "halves": 228.7,
    "two_sums": 26.3
   },
   {
    "n": 30,
    "every_plan": 5393473.5,
    "memo": 414.9,
    "halves": 325.8,
    "two_sums": 37.5
   },
   {
    "n": 50,
    "every_plan": null,
    "memo": 740.9,
    "halves": 547.5,
    "two_sums": 56.3
   },
   {
    "n": 100,
    "every_plan": null,
    "memo": 1651.3,
    "halves": 1076.3,
    "two_sums": 103.8
   }
  ],
  "zigzag": [
   {
    "n": 5,
    "every_plan": 41.1,
    "memo": 85,
    "halves": 55,
    "two_sums": 14.2
   },
   {
    "n": 10,
    "every_plan": 367.8,
    "memo": 128.3,
    "halves": 108.5,
    "two_sums": 18.6
   },
   {
    "n": 20,
    "every_plan": 45099.4,
    "memo": 257.9,
    "halves": 216,
    "two_sums": 26.4
   },
   {
    "n": 30,
    "every_plan": 5751078,
    "memo": 449.8,
    "halves": 325.8,
    "two_sums": 37.7
   },
   {
    "n": 50,
    "every_plan": null,
    "memo": 766.8,
    "halves": 552.8,
    "two_sums": 56
   },
   {
    "n": 100,
    "every_plan": null,
    "memo": 1686.4,
    "halves": 1172.6,
    "two_sums": 105.9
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
     "Backward DP",
     "dp-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "DP over prefixes",
     "dp-nad-prefiksima.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "match",
     "match.html"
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
    ]
   ]
  ]
 ]
};
