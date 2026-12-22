// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counts": "pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Na sledeće mesto dolazi redom svaka vrednost koje još ima.\n    fn extend(\n        left: &mut [(i32, usize)], // vrednost i koliko je još ostalo\n        n: usize,\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if chosen.len() == n {\n            found.push(chosen.clone());\n            return;\n        }\n        for k in 0..left.len() {\n            let (value, count) = left[k];\n            // Svi primerci ove vrednosti su već potrošeni.\n            if count == 0 {\n                continue;\n            }\n            left[k].1 -= 1;\n            chosen.push(value);\n            extend(left, n, chosen, found);\n            // Vrati potrošeni primerak, pa probaj sledeću vrednost.\n            chosen.pop();\n            left[k].1 += 1;\n        }\n    }\n\n    // Posle sortiranja su jednaki zajedno, pa se grupe lako prebroje.\n    nums.sort_unstable();\n    let mut left: Vec<(i32, usize)> = nums\n        .chunk_by(|a, b| a == b)\n        .map(|group| (group[0], group.len()))\n        .collect();\n\n    let mut found = Vec::new();\n    let mut chosen = Vec::with_capacity(nums.len());\n    extend(&mut left, nums.len(), &mut chosen, &mut found);\n    found\n}\n",
  "next_order": "pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Sortiran niz je najmanji redosled, pa se odatle kreće.\n    nums.sort_unstable();\n    let mut found = Vec::new();\n    loop {\n        found.push(nums.clone());\n\n        // Poslednje mesto iza kog stoji veći broj. Rep iza njega opada.\n        let rise = nums.windows(2).rposition(|pair| pair[0] < pair[1]);\n        let Some(i) = rise else {\n            return found; // ceo niz opada: to je bio najveći redosled\n        };\n\n        // Najmanji veći broj iz repa dolazi na mesto i.\n        let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();\n        nums.swap(i, j);\n        // Rep i dalje opada, pa ga obrtanje uredi od najmanjeg.\n        nums[i + 1..].reverse();\n    }\n}\n",
  "seen_values": "pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.\n    fn arrange(\n        nums: &mut Vec<i32>,\n        from: usize, // prvo mesto o kom se još odlučuje\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if from + 1 >= nums.len() {\n            found.push(nums.clone());\n            return;\n        }\n        for i in from..nums.len() {\n            // Ista vrednost je već bila na ovom mestu.\n            if nums[from..i].contains(&nums[i]) {\n                continue;\n            }\n            nums.swap(from, i); // dovedi izabranog\n            arrange(nums, from + 1, found);\n            nums.swap(from, i); // vrati kako je bilo\n        }\n    }\n\n    let mut found = Vec::new();\n    arrange(&mut nums, 0, &mut found);\n    found\n}\n",
  "set_of_all": "use std::collections::HashSet;\n\npub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.\n    fn arrange(\n        nums: &mut Vec<i32>,\n        from: usize, // prvo mesto o kom se još odlučuje\n        found: &mut HashSet<Vec<i32>>,\n    ) {\n        if from + 1 >= nums.len() {\n            // Pitanje ide bez kopije: nju pravi samo nov redosled.\n            if !found.contains(nums) {\n                found.insert(nums.clone());\n            }\n            return;\n        }\n        for i in from..nums.len() {\n            nums.swap(from, i); // dovedi izabranog\n            arrange(nums, from + 1, found);\n            nums.swap(from, i); // vrati kako je bilo\n        }\n    }\n\n    let mut found = HashSet::new();\n    arrange(&mut nums, 0, &mut found);\n    found.into_iter().collect()\n}\n",
  "skip_equal": "pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen neuzetim brojevima, na sve različite načine.\n    fn extend(\n        nums: &[i32],\n        used: &mut [bool], // koji su brojevi već uzeti\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if chosen.len() == nums.len() {\n            found.push(chosen.clone());\n            return;\n        }\n        for i in 0..nums.len() {\n            // Ovaj broj već stoji na nekom od ranijih mesta.\n            if used[i] {\n                continue;\n            }\n            // Isti takav stoji levo i slobodan je: njegov izbor je na ovom\n            // mestu već isproban, pa bi ovaj dao iste redoslede.\n            if i > 0 && nums[i] == nums[i - 1] && !used[i - 1] {\n                continue;\n            }\n            used[i] = true;\n            chosen.push(nums[i]);\n            extend(nums, used, chosen, found);\n            chosen.pop();\n            used[i] = false;\n        }\n    }\n\n    // Jednaki brojevi moraju da budu susedi.\n    nums.sort_unstable();\n    let mut found = Vec::new();\n    let mut chosen = Vec::with_capacity(nums.len());\n    let mut used = vec![false; nums.len()];\n    extend(&nums, &mut used, &mut chosen, &mut found);\n    found\n}\n"
 },
 "bench": {
  "distinct": [
   {
    "n": 2,
    "set_of_all": 284.2,
    "skip_equal": 199.7,
    "seen_values": 121.5,
    "counts": 183.9,
    "next_order": 112.8
   },
   {
    "n": 3,
    "set_of_all": 864.8,
    "skip_equal": 403.5,
    "seen_values": 298.9,
    "counts": 403.3,
    "next_order": 264.2
   },
   {
    "n": 4,
    "set_of_all": 3948.4,
    "skip_equal": 1294.6,
    "seen_values": 1306.5,
    "counts": 1311.7,
    "next_order": 1159.3
   },
   {
    "n": 5,
    "set_of_all": 24874.7,
    "skip_equal": 8454.7,
    "seen_values": 7004.4,
    "counts": 7705,
    "next_order": 6166.3
   },
   {
    "n": 6,
    "set_of_all": 124649.7,
    "skip_equal": 44416.2,
    "seen_values": 31304.8,
    "counts": 47223.5,
    "next_order": 25817.8
   },
   {
    "n": 7,
    "set_of_all": 927813.9,
    "skip_equal": 333248.9,
    "seen_values": 215736.2,
    "counts": 329962.2,
    "next_order": 176623
   },
   {
    "n": 8,
    "set_of_all": 7246413.8,
    "skip_equal": 2348735.2,
    "seen_values": 1520021.5,
    "counts": 2260023.8,
    "next_order": 1250360
   }
  ],
  "pairs": [
   {
    "n": 2,
    "set_of_all": 182.8,
    "skip_equal": 147.9,
    "seen_values": 93.9,
    "counts": 130,
    "next_order": 89.9
   },
   {
    "n": 3,
    "set_of_all": 435.8,
    "skip_equal": 219.1,
    "seen_values": 155.4,
    "counts": 214.8,
    "next_order": 127.4
   },
   {
    "n": 4,
    "set_of_all": 1512.9,
    "skip_equal": 397.7,
    "seen_values": 313.2,
    "counts": 373.1,
    "next_order": 230.1
   },
   {
    "n": 5,
    "set_of_all": 9649.7,
    "skip_equal": 1553.2,
    "seen_values": 1269.8,
    "counts": 1538.1,
    "next_order": 952.9
   },
   {
    "n": 6,
    "set_of_all": 44089.5,
    "skip_equal": 5915.9,
    "seen_values": 4900.9,
    "counts": 5346.4,
    "next_order": 3572.6
   },
   {
    "n": 7,
    "set_of_all": 312022.6,
    "skip_equal": 33528,
    "seen_values": 31108.6,
    "counts": 28229.1,
    "next_order": 24485.4
   },
   {
    "n": 8,
    "set_of_all": 2114568.8,
    "skip_equal": 151573.1,
    "seen_values": 105671.7,
    "counts": 133608.6,
    "next_order": 80486.8
   }
  ],
  "equal": [
   {
    "n": 2,
    "set_of_all": 183.2,
    "skip_equal": 145.7,
    "seen_values": 85.8,
    "counts": 128.3,
    "next_order": 87.8
   },
   {
    "n": 3,
    "set_of_all": 322.5,
    "skip_equal": 155,
    "seen_values": 101,
    "counts": 134.8,
    "next_order": 89.7
   },
   {
    "n": 4,
    "set_of_all": 1018.9,
    "skip_equal": 167.8,
    "seen_values": 123.4,
    "counts": 163,
    "next_order": 90.5
   },
   {
    "n": 5,
    "set_of_all": 5657.8,
    "skip_equal": 214.8,
    "seen_values": 153.8,
    "counts": 174.2,
    "next_order": 92.3
   },
   {
    "n": 6,
    "set_of_all": 35456.9,
    "skip_equal": 219.7,
    "seen_values": 179.5,
    "counts": 185.7,
    "next_order": 94.9
   },
   {
    "n": 7,
    "set_of_all": 246859.5,
    "skip_equal": 494.1,
    "seen_values": 447.7,
    "counts": 433.1,
    "next_order": 331
   },
   {
    "n": 8,
    "set_of_all": 2111147,
    "skip_equal": 502.7,
    "seen_values": 480.3,
    "counts": 438.8,
    "next_order": 345.8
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
     "Factorial",
     "faktorijel.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "HashSet",
     "hashset.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ]
   ]
  ]
 ]
};
