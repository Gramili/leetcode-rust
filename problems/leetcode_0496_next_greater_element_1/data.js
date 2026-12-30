// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svako pitanje se nums2 čita od početka.\npub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    nums1\n        .iter()\n        .map(|x| {\n            nums2\n                .iter()\n                // sve levo od traženog broja ne učestvuje\n                .skip_while(|y| *y != x)\n                // on sam nije veći od sebe, pa ne smeta\n                .find(|y| *y > x)\n                .copied()\n                .unwrap_or(-1)\n        })\n        .collect()\n}\n",
  "position_map": "use std::collections::HashMap;\n\n/// Prvi prolaz pamti mesta, pa pitanje kreće odmah iza svog broja.\npub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    // brojevi su različiti, pa svaki ima tačno jedno mesto\n    let numbered = nums2.iter().copied().zip(0..);\n    let places: HashMap<i32, usize> = numbered.collect();\n    nums1\n        .iter()\n        .map(|x| {\n            let after = places[x] + 1;\n            // za broj bez većeg se stiže do samog kraja\n            let found = nums2[after..].iter().find(|y| *y > x);\n            found.copied().unwrap_or(-1)\n        })\n        .collect()\n}\n",
  "stack_map": "use std::collections::HashMap;\n\n/// Na steku čekaju brojevi koji još nisu videli većeg.\npub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    let mut next = HashMap::with_capacity(nums2.len());\n    let mut waiting: Vec<i32> = Vec::new();\n    for x in nums2 {\n        while let Some(&top) = waiting.last() {\n            if top > x {\n                break; // ispod su samo još veći\n            }\n            // x je prvi veći koji je naišao posle broja na vrhu\n            next.insert(top, x);\n            waiting.pop();\n        }\n        waiting.push(x);\n    }\n    // ko je ostao da čeka, nije ni upisan\n    nums1\n        .iter()\n        .map(|x| next.get(x).copied().unwrap_or(-1))\n        .collect()\n}\n",
  "stack_table": "/// Isti stek, a odgovori stoje u nizu umesto u mapi.\npub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    let largest = nums2.iter().fold(0, |a, &b| a.max(b));\n    // nula znači „nema većeg“: nijedan odgovor ne može da bude 0\n    // brojevi su do 10^4 i staju u u16, pa je tabela upola manja\n    let mut next = vec![0_u16; largest as usize + 1];\n    let mut waiting: Vec<i32> = Vec::with_capacity(nums2.len());\n    for x in nums2 {\n        while let Some(&top) = waiting.last() {\n            if top > x {\n                break; // ispod su samo još veći\n            }\n            // x je prvi veći koji je naišao posle broja na vrhu\n            next[top as usize] = x as u16;\n            waiting.pop();\n        }\n        waiting.push(x);\n    }\n    nums1\n        .iter()\n        .map(|&x| match next[x as usize] {\n            0 => -1,\n            greater => i32::from(greater),\n        })\n        .collect()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 249.3,
    "position_map": 617.6,
    "stack_map": 551.9,
    "stack_table": 746.5,
    "sorted_pairs": 364.4
   },
   {
    "n": 30,
    "brute_force": 954.5,
    "position_map": 1747.1,
    "stack_map": 1540,
    "stack_table": 1028.9,
    "sorted_pairs": 1201.7
   },
   {
    "n": 100,
    "brute_force": 6042.4,
    "position_map": 5276.9,
    "stack_map": 4801.2,
    "stack_table": 1728.9,
    "sorted_pairs": 4433.6
   },
   {
    "n": 300,
    "brute_force": 39576.2,
    "position_map": 15708.3,
    "stack_map": 13918.3,
    "stack_table": 3826.5,
    "sorted_pairs": 15138.8
   },
   {
    "n": 1000,
    "brute_force": 372157.5,
    "position_map": 53880.6,
    "stack_map": 45852.7,
    "stack_table": 11028.1,
    "sorted_pairs": 54683
   }
  ],
  "down": [
   {
    "n": 10,
    "brute_force": 234.6,
    "position_map": 632.3,
    "stack_map": 242.3,
    "stack_table": 756.6,
    "sorted_pairs": 218.9
   },
   {
    "n": 30,
    "brute_force": 1249.5,
    "position_map": 2088.3,
    "stack_map": 364.3,
    "stack_table": 769.5,
    "sorted_pairs": 330.7
   },
   {
    "n": 100,
    "brute_force": 9558.1,
    "position_map": 8390,
    "stack_map": 849.6,
    "stack_table": 1027.1,
    "sorted_pairs": 755.2
   },
   {
    "n": 300,
    "brute_force": 71015.8,
    "position_map": 43543.1,
    "stack_map": 1638.6,
    "stack_table": 1667.3,
    "sorted_pairs": 1348.1
   },
   {
    "n": 1000,
    "brute_force": 706925.3,
    "position_map": 369906,
    "stack_map": 3334.4,
    "stack_table": 3862.9,
    "sorted_pairs": 2822.1
   }
  ],
  "up": [
   {
    "n": 10,
    "brute_force": 184.3,
    "position_map": 492.3,
    "stack_map": 514.9,
    "stack_table": 832.7,
    "sorted_pairs": 228.6
   },
   {
    "n": 30,
    "brute_force": 717,
    "position_map": 1411.5,
    "stack_map": 1337.9,
    "stack_table": 846.3,
    "sorted_pairs": 557.7
   },
   {
    "n": 100,
    "brute_force": 5170.2,
    "position_map": 4126.2,
    "stack_map": 4067.5,
    "stack_table": 1057.2,
    "sorted_pairs": 1797.1
   },
   {
    "n": 300,
    "brute_force": 38028,
    "position_map": 11840.9,
    "stack_map": 11481.9,
    "stack_table": 1849.7,
    "sorted_pairs": 6528.7
   },
   {
    "n": 1000,
    "brute_force": 373703.7,
    "position_map": 39611.6,
    "stack_map": 38993.7,
    "stack_table": 4453.2,
    "sorted_pairs": 23644.3
   }
  ],
  "small": [
   {
    "n": 10,
    "brute_force": 241.5,
    "position_map": 591.7,
    "stack_map": 557.9,
    "stack_table": 205.7,
    "sorted_pairs": 362.9
   },
   {
    "n": 30,
    "brute_force": 955.9,
    "position_map": 1746.5,
    "stack_map": 1540,
    "stack_table": 409.8,
    "sorted_pairs": 1170.3
   },
   {
    "n": 100,
    "brute_force": 6035.6,
    "position_map": 5453.4,
    "stack_map": 4834.7,
    "stack_table": 1171.2,
    "sorted_pairs": 4366.9
   },
   {
    "n": 300,
    "brute_force": 39199.7,
    "position_map": 15616.3,
    "stack_map": 13724.8,
    "stack_table": 3387.9,
    "sorted_pairs": 15205.1
   },
   {
    "n": 1000,
    "brute_force": 363060.4,
    "position_map": 53435,
    "stack_map": 45666.5,
    "stack_table": 10487.8,
    "sorted_pairs": 54716.6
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
    ],
    [
     "Stack",
     "stek.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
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
     "Stack",
     "stek.html"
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
     "fold",
     "fold.html"
    ],
    [
     "match",
     "match.html"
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
     "while let",
     "while-let.html"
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
