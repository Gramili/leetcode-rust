// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use std::collections::BTreeSet;\n\npub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    let mut nums = nums;\n    nums.sort_unstable();\n\n    let target = i64::from(target);\n    let mut found = BTreeSet::new();\n\n    for a in 0..nums.len() {\n        for b in a + 1..nums.len() {\n            for c in b + 1..nums.len() {\n                for d in c + 1..nums.len() {\n                    // Zbir četiri broja do milijardu ne staje u i32, pa se\n                    // svaki proširi pre sabiranja, a ne tek zbir.\n                    let four = [nums[a], nums[b], nums[c], nums[d]];\n                    if four.map(i64::from).iter().sum::<i64>() == target {\n                        found.insert(four);\n                    }\n                }\n            }\n        }\n    }\n\n    found.into_iter().map(Vec::from).collect()\n}\n",
  "pair_sums": "use std::collections::{HashMap, HashSet};\n\npub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    let mut nums = nums;\n    nums.sort_unstable();\n\n    let target = i64::from(target);\n    // Za svaki zbir: različiti parovi vrednosti koji ga daju.\n    let mut pairs: HashMap<i64, Vec<(i32, i32)>> = HashMap::new();\n    let mut found = HashSet::new();\n\n    for c in 0..nums.len() {\n        // Broj c je treći. U mapi su samo parovi levo od njega, pa se\n        // nijedno mesto u nizu ne može upotrebiti dvaput.\n        for d in c + 1..nums.len() {\n            let need = target - i64::from(nums[c]) - i64::from(nums[d]);\n            if let Some(lower) = pairs.get(&need) {\n                for &(a, b) in lower {\n                    found.insert([a, b, nums[c], nums[d]]);\n                }\n            }\n        }\n\n        // Za sledeće krugove i c može da bude drugi broj u paru.\n        for a in 0..c {\n            let pair = (nums[a], nums[c]);\n            let same_sum = pairs\n                .entry(i64::from(pair.0) + i64::from(pair.1))\n                .or_default();\n            // Niz je sortiran, pa isti parovi stižu jedan za drugim.\n            if same_sum.last() != Some(&pair) {\n                same_sum.push(pair);\n            }\n        }\n    }\n\n    found.into_iter().map(Vec::from).collect()\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\npub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {\n    // Širi tip od početka: zbir četiri broja ne mora da stane u i32.\n    let mut nums: Vec<i64> = nums.into_iter().map(i64::from).collect();\n    nums.sort_unstable();\n\n    let target = i64::from(target);\n    let n = nums.len();\n    let mut result = Vec::new();\n\n    // Dok ima mesta za još tri broja; kraći niz nema nijedan krug.\n    for i in 0..n.saturating_sub(3) {\n        if i > 0 && nums[i] == nums[i - 1] {\n            continue; // isti prvi broj, iste četvorke\n        }\n        // Četiri najmanja od mesta i su već previše: kraj.\n        if nums[i..i + 4].iter().sum::<i64>() > target {\n            break;\n        }\n        // Ni tri najveća nisu dovoljna: ovaj prvi broj je premali.\n        if nums[i] + nums[n - 3..].iter().sum::<i64>() < target {\n            continue;\n        }\n\n        for j in i + 1..n - 2 {\n            if j > i + 1 && nums[j] == nums[j - 1] {\n                continue; // isti drugi broj uz isti prvi\n            }\n            // Ista dva odsecanja, sada za zbir prva dva broja.\n            let two = nums[i] + nums[j];\n            if two + nums[j + 1] + nums[j + 2] > target {\n                break;\n            }\n            if two + nums[n - 2] + nums[n - 1] < target {\n                continue;\n            }\n\n            let (mut l, mut r) = (j + 1, n - 1);\n            while l < r {\n                match (two + nums[l] + nums[r]).cmp(&target) {\n                    Ordering::Less => l += 1,\n                    Ordering::Greater => r -= 1,\n                    Ordering::Equal => {\n                        let four = [nums[i], nums[j], nums[l], nums[r]];\n                        // Brojevi su stigli kao i32, pa se i vraćaju tako.\n                        result.push(four.map(|x| x as i32).to_vec());\n                        l += 1;\n                        while l < r && nums[l] == nums[l - 1] {\n                            l += 1;\n                        }\n                    }\n                }\n            }\n        }\n    }\n\n    result\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 681.7,
    "pair_sums": 6307.8,
    "two_pointers": 194.7
   },
   {
    "n": 30,
    "brute_force": 60780.2,
    "pair_sums": 59454.4,
    "two_pointers": 5559.5
   },
   {
    "n": 100,
    "brute_force": 8736999,
    "pair_sums": 832914.4,
    "two_pointers": 371220.4
   },
   {
    "n": 200,
    "brute_force": 139405080,
    "pair_sums": 3279622.5,
    "two_pointers": 3358364
   },
   {
    "n": 500,
    "brute_force": null,
    "pair_sums": 31351065,
    "two_pointers": 54570905
   },
   {
    "n": 1000,
    "brute_force": null,
    "pair_sums": 142638784,
    "two_pointers": 441849010
   }
  ],
  "repeat": [
   {
    "n": 10,
    "brute_force": 962.7,
    "pair_sums": 4251.3,
    "two_pointers": 376.7
   },
   {
    "n": 30,
    "brute_force": 99942.1,
    "pair_sums": 45758.1,
    "two_pointers": 5505.1
   },
   {
    "n": 100,
    "brute_force": 12802961,
    "pair_sums": 457352.8,
    "two_pointers": 21805.2
   },
   {
    "n": 200,
    "brute_force": 208664569,
    "pair_sums": 1758797.3,
    "two_pointers": 33930.6
   },
   {
    "n": 500,
    "brute_force": null,
    "pair_sums": 11055686,
    "two_pointers": 68733
   },
   {
    "n": 1000,
    "brute_force": null,
    "pair_sums": 45988388,
    "two_pointers": 122984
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
     "Hash table",
     "hes-tabela.html"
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
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
