// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "find_pivot": "pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n    let first = nums[0];\n\n    // Pre prekida nijedan broj nije manji od prvog, a posle njega su\n    // svi manji. Niz je po tom uslovu podeljen, pa granica može da se\n    // nađe polovljenjem. Ako rotacije nema, granica je kraj niza.\n    let pivot = nums.partition_point(|&x| x >= first);\n\n    // Oba dela su sortirana. Broj može da bude samo u jednom od njih.\n    let (start, part) = if target >= first {\n        (0, &nums[..pivot])\n    } else {\n        (pivot, &nums[pivot..])\n    };\n\n    match part.binary_search(&target) {\n        // Mesto se broji od početka dela, pa se početak dodaje.\n        Ok(i) => (start + i) as i32,\n        Err(_) => -1,\n    }\n}\n",
  "linear_scan": "pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n    nums.iter()\n        // Prvo mesto na kom stoji traženi broj; None ako ga nema.\n        .position(|&x| x == target)\n        // Zadatak umesto None traži -1.\n        .map_or(-1, |i| i as i32)\n}\n",
  "rotated_order": "pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n    let first = nums[0];\n\n    // Ključ broja: prvo da li je iza prekida, pa tek onda sama vrednost.\n    // Pošto je false < true, po ovom ključu je ceo niz rastući.\n    let key = |x: i32| (x < first, x);\n\n    match nums.binary_search_by_key(&key(target), |&x| key(x)) {\n        Ok(i) => i as i32,\n        Err(_) => -1,\n    }\n}\n",
  "sorted_half": "pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n    // Ako broj postoji, on je u delu [low, high), bez samog high.\n    let (mut low, mut high) = (0, nums.len());\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if nums[middle] == target {\n            return middle as i32;\n        }\n\n        if nums[low] <= nums[middle] {\n            // Od low do middle nema prekida, pa se iz krajeva vidi\n            // da li je broj tu.\n            if nums[low] <= target && target < nums[middle] {\n                high = middle;\n            } else {\n                low = middle + 1;\n            }\n        } else {\n            // Prekid je levo, dakle desno od middle je sve uređeno.\n            if nums[middle] < target && target <= nums[high - 1] {\n                low = middle + 1;\n            } else {\n                high = middle;\n            }\n        }\n    }\n\n    -1\n}\n"
 },
 "bench": {
  "hit": [
   {
    "n": 10,
    "linear_scan": 17,
    "find_pivot": 29.7,
    "sorted_half": 27.6,
    "rotated_order": 25
   },
   {
    "n": 30,
    "linear_scan": 23.3,
    "find_pivot": 36.6,
    "sorted_half": 36.2,
    "rotated_order": 31.5
   },
   {
    "n": 100,
    "linear_scan": 43.7,
    "find_pivot": 50.7,
    "sorted_half": 48.2,
    "rotated_order": 45.5
   },
   {
    "n": 300,
    "linear_scan": 104.1,
    "find_pivot": 71,
    "sorted_half": 64.9,
    "rotated_order": 65.2
   },
   {
    "n": 1000,
    "linear_scan": 314.1,
    "find_pivot": 107.1,
    "sorted_half": 99.1,
    "rotated_order": 96.5
   },
   {
    "n": 3000,
    "linear_scan": 918.3,
    "find_pivot": 193.4,
    "sorted_half": 177.8,
    "rotated_order": 177.8
   },
   {
    "n": 10000,
    "linear_scan": 2948.9,
    "find_pivot": 408.8,
    "sorted_half": 372.1,
    "rotated_order": 372.6
   },
   {
    "n": 30000,
    "linear_scan": 8284,
    "find_pivot": 503.7,
    "sorted_half": 406.2,
    "rotated_order": 427.8
   },
   {
    "n": 100000,
    "linear_scan": 25487.3,
    "find_pivot": 588.4,
    "sorted_half": 436.5,
    "rotated_order": 474.9
   }
  ],
  "miss": [
   {
    "n": 10,
    "linear_scan": 11.6,
    "find_pivot": 30.9,
    "sorted_half": 30.3,
    "rotated_order": 26
   },
   {
    "n": 30,
    "linear_scan": 22.3,
    "find_pivot": 37.1,
    "sorted_half": 36.6,
    "rotated_order": 32.1
   },
   {
    "n": 100,
    "linear_scan": 68.2,
    "find_pivot": 51.3,
    "sorted_half": 50.3,
    "rotated_order": 46
   },
   {
    "n": 300,
    "linear_scan": 181.2,
    "find_pivot": 73.4,
    "sorted_half": 67.7,
    "rotated_order": 67.1
   },
   {
    "n": 1000,
    "linear_scan": 575,
    "find_pivot": 110.2,
    "sorted_half": 99.8,
    "rotated_order": 97.4
   },
   {
    "n": 3000,
    "linear_scan": 1698.9,
    "find_pivot": 196,
    "sorted_half": 179.6,
    "rotated_order": 178
   },
   {
    "n": 10000,
    "linear_scan": 5543.5,
    "find_pivot": 373.1,
    "sorted_half": 343.6,
    "rotated_order": 343.1
   },
   {
    "n": 30000,
    "linear_scan": 16101.4,
    "find_pivot": 472.4,
    "sorted_half": 390.8,
    "rotated_order": 399.5
   },
   {
    "n": 100000,
    "linear_scan": 53190.3,
    "find_pivot": 591.8,
    "sorted_half": 443.5,
    "rotated_order": 474.9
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
     "Rotated array",
     "rotiran-niz.html"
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
     "binary_search",
     "binary-search.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
