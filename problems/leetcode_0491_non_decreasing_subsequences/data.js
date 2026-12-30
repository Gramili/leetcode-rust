// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_masks": "use std::collections::HashSet;\n\n/// Vreme O(n · 2ⁿ), ma koliko podnizova na kraju ostalo.\npub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    let mut found = HashSet::new();\n    for mask in 0_u32..1 << nums.len() {\n        // zadatak traži bar dva broja\n        if mask.count_ones() < 2 {\n            continue;\n        }\n        // bit i kaže da li se uzima broj sa mesta i; redosled ostaje\n        let chosen: Vec<i32> = (0..nums.len())\n            .filter(|i| mask >> i & 1 == 1)\n            .map(|i| nums[i])\n            .collect();\n        // isti podniz može da stigne sa drugih mesta: skup ga odbije\n        if chosen.is_sorted() {\n            found.insert(chosen);\n        }\n    }\n    found.into_iter().collect()\n}\n",
  "take_or_skip": "/// Vreme O(n · K), gde je K broj različitih neopadajućih podnizova.\npub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    fn go(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {\n        let Some((&x, rest)) = rest.split_first() else {\n            // o svakom broju je odlučeno\n            if chosen.len() > 1 {\n                found.push(chosen.clone());\n            }\n            return;\n        };\n        let last = chosen.last().copied();\n        // None je manje od svakog Some, pa prvi broj uvek sme\n        if last <= Some(x) {\n            chosen.push(x);\n            go(rest, chosen, found);\n            chosen.pop();\n        }\n        // „x, ne x“ i „ne x, x“ daju isti podniz; ostaje samo drugo\n        if last != Some(x) {\n            go(rest, chosen, found);\n        }\n    }\n\n    let mut found = Vec::new();\n    let mut chosen = Vec::with_capacity(nums.len());\n    go(&nums, &mut chosen, &mut found);\n    found\n}\n",
  "tried_per_level": "/// Vreme O(n · K), gde je K broj različitih neopadajućih podnizova.\npub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.\n    fn extend(\n        // brojevi desno od poslednjeg izabranog\n        rest: &[i32],\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if chosen.len() > 1 {\n            found.push(chosen.clone());\n        }\n        let last = chosen.last().copied().unwrap_or(-100);\n\n        // Vrednosti već stavljene na ovo mesto, po jedan bit za svaku.\n        // Svaki poziv ima svoj skup; u dubini se kreće od praznog.\n        let mut tried = [0_u64; 4];\n        for (i, &x) in rest.iter().enumerate() {\n            let at = (x + 100) as usize;\n            let (word, bit) = (at / 64, 1 << (at % 64));\n            // manji bi pokvario red, a isti je ovde već proban\n            if x < last || tried[word] & bit != 0 {\n                continue;\n            }\n            tried[word] |= bit;\n            chosen.push(x);\n            extend(&rest[i + 1..], chosen, found);\n            chosen.pop();\n        }\n    }\n\n    let mut found = Vec::new();\n    let mut chosen = Vec::with_capacity(nums.len());\n    extend(&nums, &mut chosen, &mut found);\n    found\n}\n"
 },
 "bench": {
  "growing": [
   {
    "n": 3,
    "all_masks": 511,
    "tried_per_level": 239,
    "take_or_skip": 223,
    "tried_set": 494,
    "tried_scan": 250,
    "growing_list": 398
   },
   {
    "n": 5,
    "all_masks": 3470,
    "tried_per_level": 1311,
    "take_or_skip": 1259,
    "tried_set": 2586,
    "tried_scan": 1364,
    "growing_list": 1544
   },
   {
    "n": 8,
    "all_masks": 56648,
    "tried_per_level": 9957,
    "take_or_skip": 9552,
    "tried_set": 21509,
    "tried_scan": 10653,
    "growing_list": 10617
   },
   {
    "n": 10,
    "all_masks": 267209,
    "tried_per_level": 30210,
    "take_or_skip": 29019,
    "tried_set": 85970,
    "tried_scan": 33780,
    "growing_list": 31448
   },
   {
    "n": 12,
    "all_masks": 1184712,
    "tried_per_level": 157875,
    "take_or_skip": 156797,
    "tried_set": 342747,
    "tried_scan": 174972,
    "growing_list": 147678
   },
   {
    "n": 15,
    "all_masks": 11180132,
    "tried_per_level": 1272254,
    "take_or_skip": 1252795,
    "tried_set": 2892719,
    "tried_scan": 1392410,
    "growing_list": 1182372
   }
  ],
  "random": [
   {
    "n": 3,
    "all_masks": 314,
    "tried_per_level": 158,
    "take_or_skip": 148,
    "tried_set": 319,
    "tried_scan": 168,
    "growing_list": 338
   },
   {
    "n": 5,
    "all_masks": 1835,
    "tried_per_level": 545,
    "take_or_skip": 550,
    "tried_set": 1121,
    "tried_scan": 581,
    "growing_list": 873
   },
   {
    "n": 8,
    "all_masks": 30586,
    "tried_per_level": 2070,
    "take_or_skip": 2113,
    "tried_set": 3721,
    "tried_scan": 2225,
    "growing_list": 2382
   },
   {
    "n": 10,
    "all_masks": 154410,
    "tried_per_level": 4176,
    "take_or_skip": 4382,
    "tried_set": 8616,
    "tried_scan": 4623,
    "growing_list": 4622
   },
   {
    "n": 12,
    "all_masks": 688531,
    "tried_per_level": 6882,
    "take_or_skip": 7223,
    "tried_set": 12569,
    "tried_scan": 7403,
    "growing_list": 7497
   },
   {
    "n": 15,
    "all_masks": 6347283,
    "tried_per_level": 13348,
    "take_or_skip": 14527,
    "tried_set": 24961,
    "tried_scan": 14727,
    "growing_list": 13615
   }
  ],
  "few": [
   {
    "n": 3,
    "all_masks": 329,
    "tried_per_level": 167,
    "take_or_skip": 159,
    "tried_set": 352,
    "tried_scan": 177,
    "growing_list": 307
   },
   {
    "n": 5,
    "all_masks": 1953,
    "tried_per_level": 467,
    "take_or_skip": 497,
    "tried_set": 931,
    "tried_scan": 512,
    "growing_list": 691
   },
   {
    "n": 8,
    "all_masks": 31261,
    "tried_per_level": 1449,
    "take_or_skip": 1596,
    "tried_set": 2759,
    "tried_scan": 1594,
    "growing_list": 1498
   },
   {
    "n": 10,
    "all_masks": 148958,
    "tried_per_level": 2432,
    "take_or_skip": 2709,
    "tried_set": 4561,
    "tried_scan": 2749,
    "growing_list": 2243
   },
   {
    "n": 12,
    "all_masks": 607525,
    "tried_per_level": 3033,
    "take_or_skip": 3269,
    "tried_set": 6103,
    "tried_scan": 3862,
    "growing_list": 2812
   },
   {
    "n": 15,
    "all_masks": 5527596,
    "tried_per_level": 5796,
    "take_or_skip": 6675,
    "tried_set": 10431,
    "tried_scan": 5693,
    "growing_list": 4394
   }
  ],
  "falling": [
   {
    "n": 3,
    "all_masks": 160,
    "tried_per_level": 71,
    "take_or_skip": 64,
    "tried_set": 159,
    "tried_scan": 72,
    "growing_list": 222
   },
   {
    "n": 5,
    "all_masks": 919,
    "tried_per_level": 100,
    "take_or_skip": 90,
    "tried_set": 304,
    "tried_scan": 99,
    "growing_list": 330
   },
   {
    "n": 8,
    "all_masks": 14472,
    "tried_per_level": 154,
    "take_or_skip": 159,
    "tried_set": 566,
    "tried_scan": 164,
    "growing_list": 505
   },
   {
    "n": 10,
    "all_masks": 95673,
    "tried_per_level": 249,
    "take_or_skip": 260,
    "tried_set": 688,
    "tried_scan": 275,
    "growing_list": 673
   },
   {
    "n": 12,
    "all_masks": 491472,
    "tried_per_level": 483,
    "take_or_skip": 515,
    "tried_set": 963,
    "tried_scan": 501,
    "growing_list": 970
   },
   {
    "n": 15,
    "all_masks": 4842138,
    "tried_per_level": 561,
    "take_or_skip": 610,
    "tried_set": 1345,
    "tried_scan": 577,
    "growing_list": 1207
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
     "Recursion",
     "rekurzija.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "enumerate",
     "enumerate.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
