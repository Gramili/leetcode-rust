// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {\n    for (i, &x) in numbers.iter().enumerate() {\n        let need = target - x;\n        // Traži se samo desno od i, pa se broj ne uparuje sa sobom.\n        let rest = &numbers[i + 1..];\n        if let Ok(k) = rest.binary_search(&need) {\n            // k je mesto u ostatku; u celom nizu je to i + 1 + k.\n            return vec![i as i32 + 1, (i + 1 + k) as i32 + 1];\n        }\n    }\n    vec![]\n}\n",
  "brute_force": "pub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {\n    for i in 0..numbers.len() {\n        for j in i + 1..numbers.len() {\n            if numbers[i] + numbers[j] == target {\n                // LeetCode broji mesta od 1.\n                return vec![i as i32 + 1, j as i32 + 1];\n            }\n        }\n    }\n    vec![]\n}\n",
  "hash_map": "use std::collections::HashMap;\n\npub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen = HashMap::with_capacity(numbers.len());\n    for (i, &x) in numbers.iter().enumerate() {\n        if let Some(&j) = seen.get(&(target - x)) {\n            return vec![j as i32 + 1, i as i32 + 1];\n        }\n        // Upis posle pretrage: broj ne nalazi samog sebe.\n        seen.entry(x).or_insert(i);\n    }\n    vec![]\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\npub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {\n    // n ≥ 2 po uslovu zadatka.\n    let (mut l, mut r) = (0, numbers.len() - 1);\n    while l < r {\n        match (numbers[l] + numbers[r]).cmp(&target) {\n            // Premalo: numbers[l] ni sa najvećim ne stiže.\n            Ordering::Less => l += 1,\n            // Previše: numbers[r] ni sa najmanjim ne pada.\n            Ordering::Greater => r -= 1,\n            Ordering::Equal => return vec![l as i32 + 1, r as i32 + 1],\n        }\n    }\n    vec![]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 60.8,
    "binary_search": 64.1,
    "hash_map": 256.3,
    "two_pointers": 62.8
   },
   {
    "n": 30,
    "brute_force": 233.4,
    "binary_search": 127.3,
    "hash_map": 650.8,
    "two_pointers": 112.4
   },
   {
    "n": 100,
    "brute_force": 1806.8,
    "binary_search": 420,
    "hash_map": 2017,
    "two_pointers": 261.9
   },
   {
    "n": 300,
    "brute_force": 13371.2,
    "binary_search": 1419.8,
    "hash_map": 5988.5,
    "two_pointers": 690.2
   },
   {
    "n": 1000,
    "brute_force": 133450.9,
    "binary_search": 5656.5,
    "hash_map": 30747.3,
    "two_pointers": 2154.9
   },
   {
    "n": 3000,
    "brute_force": 1186824.8,
    "binary_search": 20205.5,
    "hash_map": 77202.2,
    "two_pointers": 5064.9
   },
   {
    "n": 10000,
    "brute_force": null,
    "binary_search": 80360.1,
    "hash_map": 228095.1,
    "two_pointers": 11599.8
   },
   {
    "n": 30000,
    "brute_force": null,
    "binary_search": 302397.8,
    "hash_map": 750419.5,
    "two_pointers": 27905.4
   }
  ],
  "middle": [
   {
    "n": 10,
    "brute_force": 65,
    "binary_search": 68.3,
    "hash_map": 220,
    "two_pointers": 76.7
   },
   {
    "n": 30,
    "brute_force": 324.5,
    "binary_search": 162.7,
    "hash_map": 512.1,
    "two_pointers": 190.7
   },
   {
    "n": 100,
    "brute_force": 2648.7,
    "binary_search": 590,
    "hash_map": 1528.2,
    "two_pointers": 543.5
   },
   {
    "n": 300,
    "brute_force": 19710,
    "binary_search": 2084.4,
    "hash_map": 4457.2,
    "two_pointers": 1562.4
   },
   {
    "n": 1000,
    "brute_force": 205379.2,
    "binary_search": 8606.2,
    "hash_map": 15183.8,
    "two_pointers": 4943.2
   },
   {
    "n": 3000,
    "brute_force": 1813514.9,
    "binary_search": 30288.7,
    "hash_map": 42059,
    "two_pointers": 11287.1
   },
   {
    "n": 10000,
    "brute_force": null,
    "binary_search": 117534.5,
    "hash_map": 125324,
    "two_pointers": 21567
   },
   {
    "n": 30000,
    "brute_force": null,
    "binary_search": 404265.2,
    "hash_map": 619438.5,
    "two_pointers": 45747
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
     "Binary search",
     "binarna-pretraga.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "binary_search",
     "binary-search.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "match",
     "match.html"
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
