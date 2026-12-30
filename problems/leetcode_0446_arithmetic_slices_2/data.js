// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "enumerate_all": "pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    // Korak između dva mesta, u 64 bita da ne prekorači.\n    fn step(nums: &[i32], from: usize, to: usize) -> i64 {\n        i64::from(nums[to]) - i64::from(nums[from])\n    }\n\n    /// Koliko ispravnih nastaje produžavanjem podniza koji se završava na\n    /// mestu `last`, a ide korakom `wanted`.\n    fn extend(nums: &[i32], last: usize, wanted: i64) -> i32 {\n        let mut found = 0;\n        for next in last + 1..nums.len() {\n            if step(nums, last, next) == wanted {\n                // ovaj jedan, i svi koji od njega nastaju\n                found += 1 + extend(nums, next, wanted);\n            }\n        }\n        found\n    }\n\n    let mut total = 0;\n    for first in 0..nums.len() {\n        for second in first + 1..nums.len() {\n            // dva broja određuju korak, ali se sami ne računaju\n            total += extend(&nums, second, step(&nums, first, second));\n        }\n    }\n    total\n}\n",
  "step_maps": "use std::collections::HashMap;\n\npub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    // Broje se i slabi podnizovi, od samo dva broja. Zbir jeste u granicama\n    // i32, ali sa slabima ume da ih pređe, pa su brojači u32.\n    let mut ending: Vec<HashMap<i64, u32>> = Vec::with_capacity(nums.len());\n    let mut total = 0;\n    for (i, &x) in nums.iter().enumerate() {\n        let mut here = HashMap::with_capacity(i);\n        for (&y, earlier) in nums.iter().zip(&ending) {\n            let step = i64::from(x) - i64::from(y);\n            let longer = earlier.get(&step).copied().unwrap_or(0);\n            // svaki od njih sa brojem x ima bar tri člana\n            total += longer;\n            // a novi par (y, x) je zasad slab\n            *here.entry(step).or_insert(0) += longer + 1;\n        }\n        ending.push(here);\n    }\n    total as i32\n}\n",
  "value_table": "pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    // Sve različite vrednosti, uređene. Dalje se radi sa njihovim mestima.\n    let mut values = nums.clone();\n    values.sort_unstable();\n    values.dedup();\n    let u = values.len();\n    // waiting[b * u + a]: podnizovi od bar dva člana kojima je poslednji a,\n    // a sledeći bi morao da bude b.\n    let mut waiting = vec![0_u32; u * u];\n    // seen[a]: koliko se puta vrednost a dosad pojavila\n    let mut seen = vec![0_u32; u];\n    let mut total = 0;\n    for &x in &nums {\n        let b = values.partition_point(|&v| v < x);\n        // Svi koji su čekali x sada imaju bar tri člana.\n        total += waiting[b * u..][..u].iter().sum::<u32>();\n\n        // Prethodni i sledeći su jednako udaljeni od x: zbir im je 2x.\n        let twice = 2 * i64::from(x);\n        let (mut l, mut r) = (0, u - 1);\n        while l < r {\n            let sum = i64::from(values[l]) + i64::from(values[r]);\n            if sum == twice {\n                // l pa x čeka r, a r pa x čeka l\n                waiting[r * u + b] += waiting[b * u + l] + seen[l];\n                waiting[l * u + b] += waiting[b * u + r] + seen[r];\n            }\n            l += usize::from(sum <= twice);\n            r -= usize::from(sum >= twice);\n        }\n        // Pokazivači se uvek sretnu na samom x: to je korak nula.\n        waiting[b * u + b] = 2 * waiting[b * u + b] + seen[b];\n        seen[b] += 1;\n    }\n    total as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "enumerate_all": 265,
    "step_maps": 2129.7,
    "value_table": 621.1,
    "place_pairs": 1567.6
   },
   {
    "n": 30,
    "enumerate_all": 4482.8,
    "step_maps": 19666.8,
    "value_table": 4189.1,
    "place_pairs": 10951.8
   },
   {
    "n": 100,
    "enumerate_all": 137089.9,
    "step_maps": 221208.5,
    "value_table": 42407.5,
    "place_pairs": 116518.1
   },
   {
    "n": 300,
    "enumerate_all": 3207618,
    "step_maps": 2086126.7,
    "value_table": 356559.4,
    "place_pairs": 864767.3
   },
   {
    "n": 1000,
    "enumerate_all": null,
    "step_maps": 35007485,
    "value_table": 3885848.5,
    "place_pairs": 9244926
   }
  ],
  "steps": [
   {
    "n": 10,
    "enumerate_all": 569.7,
    "step_maps": 2146.9,
    "value_table": 560.5,
    "place_pairs": 1674.5
   },
   {
    "n": 30,
    "enumerate_all": 14373.1,
    "step_maps": 20683.1,
    "value_table": 4874.3,
    "place_pairs": 12829.2
   },
   {
    "n": 100,
    "enumerate_all": 615076.1,
    "step_maps": 228084.1,
    "value_table": 36188,
    "place_pairs": 126750.5
   },
   {
    "n": 300,
    "enumerate_all": 16866542,
    "step_maps": 2273408.3,
    "value_table": 305906.4,
    "place_pairs": 1071131
   },
   {
    "n": 1000,
    "enumerate_all": null,
    "step_maps": 41404074,
    "value_table": 4947768,
    "place_pairs": 13424932
   }
  ],
  "repeats": [
   {
    "n": 10,
    "enumerate_all": 722.8,
    "step_maps": 2252.4,
    "value_table": 386.5,
    "place_pairs": 1807
   },
   {
    "n": 30,
    "enumerate_all": 13433.7,
    "step_maps": 20677.8,
    "value_table": 1592.6,
    "place_pairs": 14306
   },
   {
    "n": 100,
    "enumerate_all": 331672.9,
    "step_maps": 229750.6,
    "value_table": 12217.2,
    "place_pairs": 146581.9
   },
   {
    "n": 300,
    "enumerate_all": 7029041,
    "step_maps": 2237372.3,
    "value_table": 87647.8,
    "place_pairs": 1370952
   },
   {
    "n": 1000,
    "enumerate_all": null,
    "step_maps": 38662240,
    "value_table": 864046,
    "place_pairs": 16764229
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
     "Subsequence and subarray",
     "podniz.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Coordinate compression",
     "sazimanje-koordinata.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "HashMap",
     "hashmap.html"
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
     "dedup",
     "dedup.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "partition_point",
     "partition-point.html"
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
