// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "own_place": "pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {\n    for i in 0..nums.len() {\n        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.\n        // Kad kod kuće već stoji isti takav, zamena ništa ne bi menjala.\n        loop {\n            let home = nums[i] as usize - 1;\n            if nums[home] == nums[i] {\n                break;\n            }\n            nums.swap(i, home);\n        }\n    }\n\n    // Prvi primerak je kod kuće, a drugi je ostao na tuđem mestu.\n    let placed = nums.iter().enumerate();\n    let away = placed.filter(|(i, x)| **x as usize != i + 1);\n    away.map(|(_, x)| *x).collect()\n}\n",
  "seen_table": "pub fn find_duplicates(nums: Vec<i32>) -> Vec<i32> {\n    // Brojevi su od 1 do n, pa je polje 0 višak, ali nema oduzimanja.\n    let mut seen = vec![false; nums.len() + 1];\n    let mut twice = Vec::new();\n\n    for x in nums {\n        // `replace` upiše „viđen“ i vrati ono što je dotle pisalo.\n        if std::mem::replace(&mut seen[x as usize], true) {\n            twice.push(x);\n        }\n    }\n    twice\n}\n",
  "sign_marks": "pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {\n    let mut twice = Vec::new();\n\n    for i in 0..nums.len() {\n        // Ovaj broj je možda već dobio minus kao tuđu oznaku. Njegova\n        // vrednost je i dalje tu, samo se čita bez znaka.\n        let value = nums[i].abs();\n        let mark = &mut nums[value as usize - 1];\n\n        if *mark < 0 {\n            // Oznaku je ostavio prvi primerak, dakle ovo je drugi.\n            twice.push(value);\n        } else {\n            *mark = -*mark;\n        }\n    }\n    twice\n}\n",
  "sorting": "pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {\n    nums.sort_unstable();\n\n    // Svaki broj se javlja najviše dvaput, pa jednaki susedi čine tačno\n    // jedan par, i nijedan broj ne može da bude upisan dva puta.\n    let pairs = nums.windows(2).filter(|pair| pair[0] == pair[1]);\n    pairs.map(|pair| pair[0]).collect()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "sorting": 157.1,
    "seen_table": 111.6,
    "own_place": 136.4,
    "sign_marks": 102.7,
    "flip": 73.3,
    "hash_set": 249.7
   },
   {
    "n": 100,
    "sorting": 1550,
    "seen_table": 718.7,
    "own_place": 1230,
    "sign_marks": 722.1,
    "flip": 315.2,
    "hash_set": 2249.2
   },
   {
    "n": 1000,
    "sorting": 17178.4,
    "seen_table": 5042.5,
    "own_place": 10784.7,
    "sign_marks": 5109.5,
    "flip": 2646.8,
    "hash_set": 23545.1
   },
   {
    "n": 10000,
    "sorting": 206000.8,
    "seen_table": 50890.8,
    "own_place": 111464.8,
    "sign_marks": 53797.8,
    "flip": 28005,
    "hash_set": 239522.9
   },
   {
    "n": 100000,
    "sorting": 2331956,
    "seen_table": 490343.3,
    "own_place": 1408525,
    "sign_marks": 585957.2,
    "flip": 396108.8,
    "hash_set": 2846486.5
   }
  ],
  "none": [
   {
    "n": 10,
    "sorting": 111.7,
    "seen_table": 52.4,
    "own_place": 83.3,
    "sign_marks": 48.2,
    "flip": 72.9,
    "hash_set": 239.2
   },
   {
    "n": 100,
    "sorting": 1094.2,
    "seen_table": 180.9,
    "own_place": 652.4,
    "sign_marks": 313.1,
    "flip": 314.1,
    "hash_set": 1961.6
   },
   {
    "n": 1000,
    "sorting": 14339.8,
    "seen_table": 1442.1,
    "own_place": 6067.3,
    "sign_marks": 1743.4,
    "flip": 2365.6,
    "hash_set": 19003.9
   },
   {
    "n": 10000,
    "sorting": 258511.8,
    "seen_table": 13913.1,
    "own_place": 64221.2,
    "sign_marks": 18835.3,
    "flip": 24390.5,
    "hash_set": 196782.1
   },
   {
    "n": 100000,
    "sorting": 2097894.5,
    "seen_table": 171964,
    "own_place": 1216575.5,
    "sign_marks": 265811.6,
    "flip": 393757.5,
    "hash_set": 2843762.5
   }
  ],
  "sorted": [
   {
    "n": 10,
    "sorting": 72.8,
    "seen_table": 113.2,
    "own_place": 113.7,
    "sign_marks": 105.9,
    "flip": 75.7,
    "hash_set": 252.8
   },
   {
    "n": 100,
    "sorting": 561.2,
    "seen_table": 639.3,
    "own_place": 1019.3,
    "sign_marks": 795.8,
    "flip": 426.6,
    "hash_set": 2100.7
   },
   {
    "n": 1000,
    "sorting": 4008.4,
    "seen_table": 4382.3,
    "own_place": 8400.3,
    "sign_marks": 5370.9,
    "flip": 3034.6,
    "hash_set": 20468.8
   },
   {
    "n": 10000,
    "sorting": 37611.2,
    "seen_table": 41277,
    "own_place": 81309.9,
    "sign_marks": 46742.5,
    "flip": 24782.4,
    "hash_set": 208026.1
   },
   {
    "n": 100000,
    "sorting": 367824.2,
    "seen_table": 401626,
    "own_place": 807448,
    "sign_marks": 446589.8,
    "flip": 228432.7,
    "hash_set": 2603974.5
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
     "Cyclic sort",
     "ciklicna-zamena.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Sign as a marker",
     "oznaka-u-znaku.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
