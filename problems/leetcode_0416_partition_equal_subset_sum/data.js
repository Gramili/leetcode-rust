// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bits": "/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.\npub fn can_partition(nums: Vec<i32>) -> bool {\n    let total: i32 = nums.iter().sum();\n    if total % 2 != 0 {\n        return false;\n    }\n    let half = (total / 2) as usize;\n    let words = half / 64 + 1;\n    // bit s je 1 kad neki od dosadašnjih brojeva zajedno daju s\n    let mut can = vec![0_u64; words];\n    can[0] = 1;\n    let mut old = vec![0_u64; words];\n    // najveći zbir dosad: svi dosadašnji brojevi zajedno\n    let mut most = 0;\n    for num in nums {\n        let num = num as usize;\n        // reči iza ove su još prazne, pa se ni ne diraju\n        let used = words.min(most / 64 + 1);\n        most += num;\n        // Čita se kopija od pre ovog broja, pa on ne može da uđe dvaput.\n        old[..used].copy_from_slice(&can[..used]);\n        // pomeranje za num: cele reči, pa ostatak unutar reči\n        let (jump, shift) = (num / 64, num % 64);\n        for (to, from) in can.iter_mut().skip(jump).zip(&old[..used]) {\n            *to |= from << shift;\n        }\n        if shift > 0 {\n            // gornji bitovi prelaze u sledeću reč\n            for (to, from) in can.iter_mut().skip(jump + 1).zip(&old[..used]) {\n                *to |= from >> (64 - shift);\n            }\n        }\n        // jednom dostignut zbir ostaje dostižan, pa dalje ne treba\n        if can[half / 64] >> (half % 64) & 1 == 1 {\n            return true;\n        }\n    }\n    false\n}\n",
  "memo": "/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.\npub fn can_partition(nums: Vec<i32>) -> bool {\n    /// `failed` ima po jedan red od `width` polja za svako mesto `at`.\n    fn fill(nums: &[usize], at: usize, left: usize, width: usize, failed: &mut [bool]) -> bool {\n        if left == 0 {\n            return true;\n        }\n        // brojeva više nema, ili je isto pitanje već jednom propalo\n        if at == nums.len() || failed[at * width + left] {\n            return false;\n        }\n        let num = nums[at];\n        let found = (num <= left && fill(nums, at + 1, left - num, width, failed))\n            || fill(nums, at + 1, left, width, failed);\n        // uspeh prekida sve, pa vredi pamtiti samo neuspeh\n        failed[at * width + left] = !found;\n        found\n    }\n\n    let total: i32 = nums.iter().sum();\n    if total % 2 != 0 {\n        return false;\n    }\n    let half = (total / 2) as usize;\n    let mut nums: Vec<usize> = nums.into_iter().map(|x| x as usize).collect();\n    nums.sort_unstable_by(|a, b| b.cmp(a));\n    let width = half + 1;\n    let mut failed = vec![false; nums.len() * width];\n    fill(&nums, 0, half, width, &mut failed)\n}\n",
  "search": "/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.\npub fn can_partition(nums: Vec<i32>) -> bool {\n    /// `left` je koliko još fali, a `rest` zbir svih brojeva u `nums`.\n    fn fill(nums: &[i32], left: i32, rest: i32) -> bool {\n        if left == 0 {\n            return true;\n        }\n        // ni svi preostali zajedno ne bi popunili ono što fali\n        if rest < left {\n            return false;\n        }\n        let Some((&num, others)) = nums.split_first() else {\n            return false;\n        };\n        // prvo grana u kojoj je broj uzet; druga samo ako prva ne uspe\n        (num <= left && fill(others, left - num, rest - num)) || fill(others, left, rest - num)\n    }\n\n    let total: i32 = nums.iter().sum();\n    // dva jednaka cela dela uvek daju paran zbir\n    if total % 2 != 0 {\n        return false;\n    }\n    let mut nums = nums;\n    // krupni prvi: rano se vidi da ne staju, a sitni posle popune ostatak\n    nums.sort_unstable_by(|a, b| b.cmp(a));\n    fill(&nums, total / 2, total)\n}\n",
  "table": "/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.\npub fn can_partition(nums: Vec<i32>) -> bool {\n    let total: i32 = nums.iter().sum();\n    if total % 2 != 0 {\n        return false;\n    }\n    let half = (total / 2) as usize;\n    // can[s]: neki od dosadašnjih brojeva zajedno daju s\n    let mut can = vec![false; half + 1];\n    can[0] = true;\n    for num in nums {\n        let num = num as usize;\n        // Od većeg zbira ka manjem: polje s - num je levo, pa još nije\n        // menjano, i govori šta se moglo bez ovog broja.\n        for s in (num..=half).rev() {\n            can[s] |= can[s - num];\n        }\n        // jednom dostignut zbir ostaje dostižan, pa dalje ne treba\n        if can[half] {\n            return true;\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "search": 394,
    "memo": 1105,
    "table": 3530,
    "bits": 310,
    "in_place": 226,
    "whole": 313,
    "table_split": 1121
   },
   {
    "n": 20,
    "search": 466,
    "memo": 987,
    "table": 11058,
    "bits": 479,
    "in_place": 372,
    "whole": 562,
    "table_split": 2540
   },
   {
    "n": 30,
    "search": 439,
    "memo": 1352,
    "table": 23461,
    "bits": 567,
    "in_place": 604,
    "whole": 575,
    "table_split": 4764
   },
   {
    "n": 50,
    "search": 688,
    "memo": 3171,
    "table": 64195,
    "bits": 943,
    "in_place": 1345,
    "whole": 1020,
    "table_split": 11915
   },
   {
    "n": 100,
    "search": 1325,
    "memo": 11262,
    "table": 254930,
    "bits": 2017,
    "in_place": 4563,
    "whole": 2513,
    "table_split": 44125
   },
   {
    "n": 200,
    "search": 2654,
    "memo": 50609,
    "table": 1022732,
    "bits": 5574,
    "in_place": 16460,
    "whole": 8192,
    "table_split": 192067
   }
  ],
  "none": [
   {
    "n": 10,
    "search": 980,
    "memo": 3539,
    "table": 4427,
    "bits": 359,
    "in_place": 253,
    "whole": 325,
    "table_split": 1156
   },
   {
    "n": 20,
    "search": 261508,
    "memo": 31897,
    "table": 19102,
    "bits": 652,
    "in_place": 544,
    "whole": 638,
    "table_split": 3669
   },
   {
    "n": 30,
    "search": 115516408,
    "memo": 84091,
    "table": 43928,
    "bits": 1041,
    "in_place": 1021,
    "whole": 1046,
    "table_split": 7932
   },
   {
    "n": 50,
    "search": null,
    "memo": 250408,
    "table": 125387,
    "bits": 1755,
    "in_place": 2428,
    "whole": 1704,
    "table_split": 20181
   },
   {
    "n": 100,
    "search": null,
    "memo": 993199,
    "table": 509978,
    "bits": 4632,
    "in_place": 8885,
    "whole": 4742,
    "table_split": 78616
   },
   {
    "n": 200,
    "search": null,
    "memo": 4175928,
    "table": 2104297,
    "bits": 14666,
    "in_place": 32592,
    "whole": 16605,
    "table_split": 308138
   }
  ],
  "big": [
   {
    "n": 10,
    "search": 117,
    "memo": 599,
    "table": 763,
    "bits": 227,
    "in_place": 148,
    "whole": 208,
    "table_split": 1075
   },
   {
    "n": 20,
    "search": 134,
    "memo": 1951,
    "table": 1768,
    "bits": 313,
    "in_place": 176,
    "whole": 277,
    "table_split": 2555
   },
   {
    "n": 30,
    "search": 251,
    "memo": 4329,
    "table": 3076,
    "bits": 395,
    "in_place": 210,
    "whole": 337,
    "table_split": 4466
   },
   {
    "n": 50,
    "search": 249,
    "memo": 11169,
    "table": 6620,
    "bits": 637,
    "in_place": 337,
    "whole": 584,
    "table_split": 9637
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
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
