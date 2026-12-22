// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use std::collections::HashSet;\n\npub fn combination_sum2(\n    // Niz je naš: sme da se sortira na mestu.\n    mut candidates: Vec<i32>,\n    target: i32,\n) -> Vec<Vec<i32>> {\n    // Uz sortiran ulaz je i svaka kombinacija sortirana, pa su dve iste\n    // zaista jednake.\n    candidates.sort_unstable();\n    let mut found = HashSet::new();\n\n    // Bit i u mask kaže da li je uzet broj na mestu i.\n    for mask in 1_u128..1 << candidates.len() {\n        let chosen: Vec<i32> = candidates\n            .iter()\n            .enumerate()\n            .filter(|&(i, _)| (mask >> i) & 1 == 1)\n            .map(|(_, &x)| x)\n            .collect();\n\n        // Ista kombinacija može da stigne od raznih primeraka istog broja.\n        if chosen.iter().sum::<i32>() == target {\n            found.insert(chosen);\n        }\n    }\n\n    found.into_iter().collect()\n}\n",
  "reachable_sums": "pub fn combination_sum2(\n    // Niz je naš: sme da se sortira na mestu.\n    mut candidates: Vec<i32>,\n    target: i32,\n) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen do zbira, ali samo granama koje uspevaju.\n    fn extend(\n        rest: &[i32],\n        reach: &[u64], // reach[i] važi za brojeve rest[i..]\n        left: i32,     // koliko još nedostaje do zbira\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if left == 0 {\n            found.push(chosen.clone());\n            return;\n        }\n        for (i, &x) in rest.iter().enumerate() {\n            // Brojevi od ovog do kraja ne mogu da slože ostatak.\n            if (reach[i] >> left) & 1 == 0 {\n                break;\n            }\n            // Ista vrednost na istom mestu bi dala iste kombinacije.\n            if i > 0 && x == rest[i - 1] {\n                continue;\n            }\n            // Ostatak moraju da slože brojevi posle ovog. Oduzimanje je\n            // bezbedno: x je najmanji preostali, pa je najviše left.\n            if (reach[i + 1] >> (left - x)) & 1 == 1 {\n                chosen.push(x);\n                let (after, reach) = (&rest[i + 1..], &reach[i + 1..]);\n                extend(after, reach, left - x, chosen, found);\n                chosen.pop();\n            }\n        }\n    }\n\n    candidates.sort_unstable();\n\n    // Bit s u reach[i] je 1 ako brojevi od i do kraja mogu da slože zbir s.\n    // Zbir je najviše 30, pa svi staju u jedan u64. Bez brojeva: samo nula.\n    let mut reach = vec![1_u64; candidates.len() + 1];\n    for (i, &x) in candidates.iter().enumerate().rev() {\n        // Bez x ostaju isti zbirovi, a sa x su svi za x veći.\n        reach[i] = reach[i + 1] | (reach[i + 1] << x);\n    }\n\n    let mut found = Vec::new();\n    extend(&candidates, &reach, target, &mut Vec::new(), &mut found);\n    found\n}\n",
  "skip_duplicates": "pub fn combination_sum2(\n    // Niz je naš: sme da se sortira na mestu.\n    mut candidates: Vec<i32>,\n    target: i32,\n) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen do zbira brojevima iz rest, na sve načine.\n    fn extend(\n        rest: &[i32],\n        left: i32, // koliko još nedostaje do zbira\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if left == 0 {\n            found.push(chosen.clone());\n            return;\n        }\n        for (i, &x) in rest.iter().enumerate() {\n            // Brojevi rastu: ako ovaj ne staje, ne staje nijedan posle.\n            if x > left {\n                break;\n            }\n            // Ista vrednost na istom mestu bi dala iste kombinacije.\n            if i > 0 && x == rest[i - 1] {\n                continue;\n            }\n            chosen.push(x);\n            // Od i + 1: svaki primerak sme da se uzme samo jednom.\n            extend(&rest[i + 1..], left - x, chosen, found);\n            chosen.pop();\n        }\n    }\n\n    candidates.sort_unstable();\n    let mut found = Vec::new();\n    extend(&candidates, target, &mut Vec::new(), &mut found);\n    found\n}\n",
  "sum_table": "pub fn combination_sum2(\n    // Niz je naš: sme da se sortira na mestu.\n    mut candidates: Vec<i32>,\n    target: i32,\n) -> Vec<Vec<i32>> {\n    candidates.sort_unstable();\n    let target = target as usize;\n\n    // lists[s] su sve kombinacije sa zbirom s, od dosad uzetih grupa.\n    let mut lists: Vec<Vec<Vec<i32>>> = vec![Vec::new(); target + 1];\n    lists[0].push(Vec::new());\n\n    // Svaka grupa su svi primerci jednog broja.\n    for group in candidates.chunk_by(|a, b| a == b) {\n        let x = group[0] as usize;\n        // Naniže: manji zbirovi još nemaju x, pa ga kombinacija ne može\n        // dobiti dvaput iz iste grupe.\n        for sum in (x..=target).rev() {\n            // Koliko primeraka uzeti: od jednog do cele grupe.\n            for times in 1..=group.len().min(sum / x) {\n                let from = sum - times * x;\n                for i in 0..lists[from].len() {\n                    let mut longer = lists[from][i].clone();\n                    longer.extend_from_slice(&group[..times]);\n                    lists[sum].push(longer);\n                }\n            }\n        }\n    }\n\n    // Poslednje polje je traženi zbir.\n    lists.pop().unwrap()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 150696,
    "sum_table": 2555.3,
    "skip_duplicates": 244.9,
    "reachable_sums": 210.3
   },
   {
    "n": 14,
    "brute_force": 2428234.1,
    "sum_table": 4739.9,
    "skip_duplicates": 460.6,
    "reachable_sums": 339.4
   },
   {
    "n": 18,
    "brute_force": 44526643.2,
    "sum_table": 8493.1,
    "skip_duplicates": 1089,
    "reachable_sums": 755
   },
   {
    "n": 30,
    "brute_force": null,
    "sum_table": 25069.3,
    "skip_duplicates": 3584.6,
    "reachable_sums": 3136.5
   },
   {
    "n": 50,
    "brute_force": null,
    "sum_table": 97013.6,
    "skip_duplicates": 14908.6,
    "reachable_sums": 13612.1
   },
   {
    "n": 100,
    "brute_force": null,
    "sum_table": 494643.2,
    "skip_duplicates": 67856.2,
    "reachable_sums": 64734.3
   }
  ],
  "few_values": [
   {
    "n": 10,
    "brute_force": 130766,
    "sum_table": 6802.3,
    "skip_duplicates": 929.3,
    "reachable_sums": 517.7
   },
   {
    "n": 14,
    "brute_force": 2964525.8,
    "sum_table": 10132.6,
    "skip_duplicates": 1746.3,
    "reachable_sums": 1011.9
   },
   {
    "n": 18,
    "brute_force": 58929659,
    "sum_table": 11803.3,
    "skip_duplicates": 2257,
    "reachable_sums": 1514.8
   },
   {
    "n": 30,
    "brute_force": null,
    "sum_table": 13774.4,
    "skip_duplicates": 3292.3,
    "reachable_sums": 2236.6
   },
   {
    "n": 50,
    "brute_force": null,
    "sum_table": 13485,
    "skip_duplicates": 4286.1,
    "reachable_sums": 3037.5
   },
   {
    "n": 100,
    "brute_force": null,
    "sum_table": 13948.8,
    "skip_duplicates": 7040.5,
    "reachable_sums": 5068
   }
  ],
  "dead_end": [
   {
    "n": 10,
    "brute_force": 125360.1,
    "sum_table": 4896,
    "skip_duplicates": 339.6,
    "reachable_sums": 107.5
   },
   {
    "n": 14,
    "brute_force": 2259498.1,
    "sum_table": 7100.2,
    "skip_duplicates": 759.2,
    "reachable_sums": 133.3
   },
   {
    "n": 18,
    "brute_force": 43352995.4,
    "sum_table": 10282.7,
    "skip_duplicates": 1267.9,
    "reachable_sums": 174.9
   },
   {
    "n": 30,
    "brute_force": null,
    "sum_table": 22401.2,
    "skip_duplicates": 2767.4,
    "reachable_sums": 268.9
   },
   {
    "n": 50,
    "brute_force": null,
    "sum_table": 34406.6,
    "skip_duplicates": 4828.8,
    "reachable_sums": 482.3
   },
   {
    "n": 100,
    "brute_force": null,
    "sum_table": 62890.1,
    "skip_duplicates": 10631.4,
    "reachable_sums": 1103.6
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Combinations",
     "kombinacije.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
