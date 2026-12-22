// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn combination_sum(\n    // Niz je naš: sme da se sortira na mestu.\n    mut candidates: Vec<i32>,\n    target: i32,\n) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen do zbira brojevima iz rest, na sve načine.\n    fn extend(\n        rest: &[i32],\n        left: i32, // koliko još nedostaje do zbira\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if left == 0 {\n            found.push(chosen.clone());\n            return;\n        }\n        for (i, &x) in rest.iter().enumerate() {\n            // Brojevi rastu: ako ovaj ne staje, ne staje nijedan posle.\n            if x > left {\n                break;\n            }\n            chosen.push(x);\n            // Od i, a ne od 0: raniji brojevi se više ne biraju, pa svaka\n            // kombinacija nastane samo jednim redom. Isti broj sme opet.\n            extend(&rest[i..], left - x, chosen, found);\n            chosen.pop();\n        }\n    }\n\n    candidates.sort_unstable();\n    let mut found = Vec::new();\n    extend(&candidates, target, &mut Vec::new(), &mut found);\n    found\n}\n",
  "brute_force": "use std::collections::HashSet;\n\npub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen do zbira svim brojevima, bez obzira na redosled.\n    fn extend(\n        candidates: &[i32],\n        left: i32, // koliko još nedostaje do zbira\n        chosen: &mut Vec<i32>,\n        found: &mut HashSet<Vec<i32>>,\n    ) {\n        if left == 0 {\n            // 2 2 3 i 3 2 2 su ista kombinacija. Sortirane su jednake, pa\n            // skup zadrži samo jednu.\n            let mut sorted = chosen.clone();\n            sorted.sort_unstable();\n            found.insert(sorted);\n            return;\n        }\n        // Na svako mesto može da dođe svaki broj koji staje.\n        for &x in candidates {\n            if x <= left {\n                chosen.push(x);\n                extend(candidates, left - x, chosen, found);\n                chosen.pop();\n            }\n        }\n    }\n\n    let mut found = HashSet::new();\n    extend(&candidates, target, &mut Vec::new(), &mut found);\n    found.into_iter().collect()\n}\n",
  "reachable_sums": "pub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    /// Dopunjava chosen do zbira, ali samo granama koje uspevaju.\n    fn extend(\n        rest: &[i32],\n        reach: &[u64], // reach[i] važi za brojeve rest[i..]\n        left: i32,     // koliko još nedostaje do zbira\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if left == 0 {\n            found.push(chosen.clone());\n            return;\n        }\n        for (i, &x) in rest.iter().enumerate() {\n            // Ni ovaj ni brojevi posle njega ne mogu da slože ostatak.\n            if (reach[i] >> left) & 1 == 0 {\n                break;\n            }\n            // Uzmi x samo ako ostatak posle njega može da se složi.\n            if x <= left && (reach[i] >> (left - x)) & 1 == 1 {\n                chosen.push(x);\n                extend(&rest[i..], &reach[i..], left - x, chosen, found);\n                chosen.pop();\n            }\n        }\n    }\n\n    // Bit s u reach[i] je 1 ako brojevi od i do kraja mogu da slože zbir s.\n    // Zbir je najviše 40, pa svi staju u jedan u64. Bez brojeva: samo nula.\n    let mut reach = vec![1_u64; candidates.len() + 1];\n    for (i, &x) in candidates.iter().enumerate().rev() {\n        let mut sums = reach[i + 1];\n        // Pomeranje za x dodaje jedan primerak svim zbirovima odjednom.\n        // Pomeranje za 2x zatim dozvoli do tri, za 4x do sedam...\n        let mut step = x;\n        while step <= target {\n            sums |= sums << step;\n            step *= 2;\n        }\n        reach[i] = sums;\n    }\n\n    let mut found = Vec::new();\n    extend(&candidates, &reach, target, &mut Vec::new(), &mut found);\n    found\n}\n",
  "sum_table": "pub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    let target = target as usize;\n\n    // lists[s] su sve kombinacije sa zbirom s, od dosad uzetih brojeva.\n    let mut lists: Vec<Vec<Vec<i32>>> = vec![Vec::new(); target + 1];\n\n    // Zbir 0 ima tačno jednu kombinaciju: praznu.\n    lists[0].push(Vec::new());\n\n    for x in candidates {\n        let step = x as usize;\n        // Naviše: lists[sum - step] već sadrži i kombinacije sa x, pa\n        // isti broj može da uđe više puta.\n        for sum in step..=target {\n            for i in 0..lists[sum - step].len() {\n                let mut longer = lists[sum - step][i].clone();\n                longer.push(x);\n                lists[sum].push(longer);\n            }\n        }\n    }\n\n    // Poslednje polje je traženi zbir.\n    lists.pop().unwrap()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 317.6,
    "sum_table": 444.4,
    "backtracking": 158.4,
    "reachable_sums": 157.1
   },
   {
    "n": 14,
    "brute_force": 906.7,
    "sum_table": 883,
    "backtracking": 213.5,
    "reachable_sums": 208.9
   },
   {
    "n": 20,
    "brute_force": 5787.6,
    "sum_table": 2348.2,
    "backtracking": 510.3,
    "reachable_sums": 370.4
   },
   {
    "n": 26,
    "brute_force": 48810.1,
    "sum_table": 5462.4,
    "backtracking": 935.7,
    "reachable_sums": 695.6
   },
   {
    "n": 32,
    "brute_force": null,
    "sum_table": 10417.7,
    "backtracking": 1761.2,
    "reachable_sums": 1336.6
   },
   {
    "n": 40,
    "brute_force": null,
    "sum_table": 20196.8,
    "backtracking": 2935.5,
    "reachable_sums": 2282.2
   }
  ],
  "dead_end": [
   {
    "n": 10,
    "brute_force": 205.7,
    "sum_table": 530.2,
    "backtracking": 160,
    "reachable_sums": 86.4
   },
   {
    "n": 14,
    "brute_force": 394.4,
    "sum_table": 990,
    "backtracking": 212.5,
    "reachable_sums": 88
   },
   {
    "n": 20,
    "brute_force": 1527.9,
    "sum_table": 3178.5,
    "backtracking": 395.4,
    "reachable_sums": 89.8
   },
   {
    "n": 26,
    "brute_force": 4806,
    "sum_table": 6279.5,
    "backtracking": 667.4,
    "reachable_sums": 96
   },
   {
    "n": 32,
    "brute_force": null,
    "sum_table": 13016.9,
    "backtracking": 1223.6,
    "reachable_sums": 100.5
   },
   {
    "n": 40,
    "brute_force": null,
    "sum_table": 39406,
    "backtracking": 3099.3,
    "reachable_sums": 105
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
     "Doubling",
     "udvostrucavanje.html"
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
