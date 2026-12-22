// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "/// Vreme O(n + R), dodatna memorija O(R), gde je R broj mogućih vrednosti.\npub fn find_kth_largest(nums: Vec<i32>, k: i32) -> i32 {\n    // Iz zadatka: sve vrednosti su od −10.000 do 10.000.\n    const LOWEST: i32 = -10_000;\n    const VALUES: usize = 20_001;\n\n    let mut count = [0; VALUES];\n    for x in nums {\n        count[(x - LOWEST) as usize] += 1;\n    }\n    // Koliko mesta još treba preći, od najveće vrednosti naniže.\n    let mut left = k;\n    for (at, &times) in count.iter().enumerate().rev() {\n        left -= times;\n        if left <= 0 {\n            return at as i32 + LOWEST;\n        }\n    }\n    unreachable!(\"k nije veće od broja elemenata\")\n}\n",
  "library": "/// Vreme O(n) i u najgorem slučaju, dodatna memorija O(1).\npub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {\n    // k-ti najveći je na mestu n − k kad se broji od najmanjeg.\n    let target = nums.len() - k as usize;\n    // Vraća (manji ili jednaki, traženi, veći ili jednaki). Dva dela sa\n    // strane nisu uređena, i ovde nisu ni potrebna.\n    let (_, kth, _) = nums.select_nth_unstable(target);\n    *kth\n}\n",
  "min_heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Vreme O(n log k), dodatna memorija O(k).\npub fn find_kth_largest(nums: Vec<i32>, k: i32) -> i32 {\n    let (first, rest) = nums.split_at(k as usize);\n    // BinaryHeap na vrhu drži najveći, a ovde treba najmanji: Reverse\n    // okreće poređenje.\n    let mut heap: BinaryHeap<_> = first.iter().map(|&x| Reverse(x)).collect();\n    for &x in rest {\n        // Vrh je k-ti najveći od svega viđenog. Gomila nikad nije prazna.\n        let mut weakest = heap.peek_mut().unwrap();\n        if x > weakest.0 {\n            // Nov broj seda na mesto najslabijeg. Gomila se sama popravi\n            // kad `weakest` nestane, na kraju kruga.\n            *weakest = Reverse(x);\n        }\n    }\n    heap.peek().unwrap().0\n}\n",
  "quickselect": "use std::cmp::Ordering;\n\n/// Vreme u proseku O(n), u najgorem slučaju O(n²). Dodatna memorija O(1).\npub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {\n    // Mesto k-tog najvećeg kad bi niz bio uređen rastuće.\n    let target = nums.len() - k as usize;\n    // Traženo mesto je uvek u [from, to).\n    let (mut from, mut to) = (0, nums.len());\n    let mut seed = 5_u32;\n    loop {\n        // Nasumičan pivot: nijedan običan redosled ulaza nije loš.\n        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        let pick = from + ((seed as u64 * (to - from) as u64) >> 32) as usize;\n        let pivot = nums[pick];\n\n        // [from, less) manji, [less, i) jednaki, [more, to) veći;\n        // [i, more) još nije pregledano.\n        let (mut less, mut i, mut more) = (from, from, to);\n        while i < more {\n            match nums[i].cmp(&pivot) {\n                Ordering::Less => {\n                    nums.swap(less, i);\n                    less += 1;\n                    i += 1;\n                }\n                Ordering::Equal => i += 1,\n                Ordering::Greater => {\n                    // Broj koji dođe sa kraja nije pregledan: i ostaje.\n                    more -= 1;\n                    nums.swap(i, more);\n                }\n            }\n        }\n\n        if target < less {\n            to = less;\n        } else if target >= more {\n            from = more;\n        } else {\n            // Mesto je među jednakima, a oni su već tu gde treba.\n            return pivot;\n        }\n    }\n}\n",
  "sorting": "/// Vreme O(n log n), dodatna memorija O(log n).\npub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {\n    // Jednake vrednosti se ne razlikuju, pa stabilnost nije potrebna.\n    nums.sort_unstable();\n    // Rastući redosled: najveći je poslednji, a k-ti najveći k-ti od kraja.\n    nums[nums.len() - k as usize]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "sorting": 78.5,
    "min_heap": 96.6,
    "quickselect": 114.7,
    "counting": 6069.5,
    "library": 74.9
   },
   {
    "n": 100,
    "sorting": 845.9,
    "min_heap": 772.5,
    "quickselect": 1117.8,
    "counting": 6190.6,
    "library": 337.3
   },
   {
    "n": 1000,
    "sorting": 11361.4,
    "min_heap": 8904.3,
    "quickselect": 10808.5,
    "counting": 7221.6,
    "library": 2092.2
   },
   {
    "n": 10000,
    "sorting": 141873.3,
    "min_heap": 111174.9,
    "quickselect": 104489.7,
    "counting": 18111.7,
    "library": 17988.4
   },
   {
    "n": 100000,
    "sorting": 1672800.4,
    "min_heap": 1568436.4,
    "quickselect": 1058393,
    "counting": 123654.9,
    "library": 172019.5
   }
  ],
  "small_k": [
   {
    "n": 10,
    "sorting": 79.9,
    "min_heap": 72.3,
    "quickselect": 87.2,
    "counting": 9131.7,
    "library": 25.6
   },
   {
    "n": 100,
    "sorting": 845.9,
    "min_heap": 551.9,
    "quickselect": 986.6,
    "counting": 3081.5,
    "library": 329.6
   },
   {
    "n": 1000,
    "sorting": 11352.1,
    "min_heap": 1699.9,
    "quickselect": 7609.7,
    "counting": 3521.4,
    "library": 1958.6
   },
   {
    "n": 10000,
    "sorting": 141545.1,
    "min_heap": 9330,
    "quickselect": 71557.1,
    "counting": 14338.2,
    "library": 17343.1
   },
   {
    "n": 100000,
    "sorting": 1673350.4,
    "min_heap": 81338.7,
    "quickselect": 711944.8,
    "counting": 119852.2,
    "library": 169807.9
   }
  ],
  "sorted": [
   {
    "n": 10,
    "sorting": 14.9,
    "min_heap": 62.3,
    "quickselect": 54.3,
    "counting": 6101.8,
    "library": 19.8
   },
   {
    "n": 100,
    "sorting": 69.2,
    "min_heap": 569.1,
    "quickselect": 488,
    "counting": 6171.8,
    "library": 221.6
   },
   {
    "n": 1000,
    "sorting": 561.7,
    "min_heap": 8556.3,
    "quickselect": 4328,
    "counting": 7397.8,
    "library": 1952.2
   },
   {
    "n": 10000,
    "sorting": 5444.9,
    "min_heap": 127565.9,
    "quickselect": 40906.1,
    "counting": 15169.8,
    "library": 17754.3
   },
   {
    "n": 100000,
    "sorting": 53706.2,
    "min_heap": 1854326.5,
    "quickselect": 404313.3,
    "counting": 105158.4,
    "library": 170998
   }
  ],
  "few": [
   {
    "n": 10,
    "sorting": 76.7,
    "min_heap": 93,
    "quickselect": 96.6,
    "counting": 9804.8,
    "library": 73.9
   },
   {
    "n": 100,
    "sorting": 643.5,
    "min_heap": 703.3,
    "quickselect": 725.3,
    "counting": 9891.1,
    "library": 259.1
   },
   {
    "n": 1000,
    "sorting": 3450.3,
    "min_heap": 8036.1,
    "quickselect": 6702.3,
    "counting": 10682.4,
    "library": 1868.8
   },
   {
    "n": 10000,
    "sorting": 31477,
    "min_heap": 94190.3,
    "quickselect": 65778.3,
    "counting": 18782.9,
    "library": 17136.2
   },
   {
    "n": 100000,
    "sorting": 309901.2,
    "min_heap": 1107742.1,
    "quickselect": 646192.4,
    "counting": 98017.5,
    "library": 166985.3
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Dutch national flag",
     "holandska-zastava.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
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
     "BinaryHeap",
     "binaryheap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "const",
     "const.html"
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
     "Reverse",
     "reverse.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
