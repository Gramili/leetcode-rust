// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {\n    let mut count = 0;\n    for a in &nums1 {\n        for b in &nums2 {\n            for c in &nums3 {\n                // Zbir tri broja se računa jednom, van najdublje petlje.\n                // Četiri broja do 2^28 daju najviše 2^30: staje u i32.\n                let three = a + b + c;\n                for d in &nums4 {\n                    // Bez grananja: tačno je 1, netačno 0.\n                    count += i32::from(three + d == 0);\n                }\n            }\n        }\n    }\n    count\n}\n",
  "pair_sums": "use std::collections::HashMap;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {\n    /// Heš jednog broja: množenje, pa gornja polovina siđe u donju.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i32(&mut self, sum: i32) {\n            let product = (sum as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i32\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n\n    // Za svaki zbir a + b: koliko parova mesta ga daje.\n    // Zbirova je najviše n², pa se mesto uzme odmah i tabela ne raste.\n    type Pairs = HashMap<i32, i32, BuildHasherDefault<Mix>>;\n    let most = nums1.len() * nums2.len();\n    let mut pairs = Pairs::with_capacity_and_hasher(most, Default::default());\n    for a in &nums1 {\n        for b in &nums2 {\n            *pairs.entry(a + b).or_insert(0) += 1;\n        }\n    }\n\n    let mut count = 0;\n    for c in &nums3 {\n        for d in &nums4 {\n            // Svaki par (c, d) ide uz sve parove čiji je zbir suprotan.\n            count += pairs.get(&-(c + d)).unwrap_or(&0);\n        }\n    }\n    count\n}\n",
  "sorted_sums": "pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {\n    /// Svi zbirovi po jednog broja iz oba niza, od najmanjeg.\n    fn sums(x: &[i32], y: &[i32]) -> Vec<i32> {\n        let mut all = Vec::with_capacity(x.len() * y.len());\n        for a in x {\n            all.extend(y.iter().map(|b| a + b));\n        }\n        all.sort_unstable();\n        all\n    }\n\n    let left = sums(&nums1, &nums2);\n    let right = sums(&nums3, &nums4);\n    // left se čita od početka, a right od kraja: j je broj preostalih.\n    let (mut i, mut j) = (0, right.len());\n    let mut count = 0;\n    while i < left.len() && j > 0 {\n        let (low, high) = (left[i], right[j - 1]);\n        let sum = low + high;\n        if sum < 0 {\n            i += 1;\n        } else if sum > 0 {\n            j -= 1;\n        } else {\n            // Jednaki stoje jedan do drugog. Uzmi celu grupu sa obe\n            // strane: svaki levi ide uz svaki desni.\n            let (from_i, from_j) = (i, j);\n            while i < left.len() && left[i] == low {\n                i += 1;\n            }\n            while j > 0 && right[j - 1] == high {\n                j -= 1;\n            }\n            count += (i - from_i) * (from_j - j);\n        }\n    }\n    count as i32\n}\n",
  "three_loops": "use std::collections::HashMap;\n\npub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {\n    // Koliko puta se koji broj javlja u četvrtom nizu.\n    let mut times: HashMap<i32, i32> = HashMap::with_capacity(nums4.len());\n    for d in nums4 {\n        *times.entry(d).or_insert(0) += 1;\n    }\n\n    let mut count = 0;\n    for a in &nums1 {\n        for b in &nums2 {\n            for c in &nums3 {\n                // Prva tri broja određuju četvrti: mora da ih poništi.\n                count += times.get(&-(a + b + c)).unwrap_or(&0);\n            }\n        }\n    }\n    count\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 3,
    "brute_force": 195.9,
    "three_loops": 571.3,
    "sorted_sums": 345.2,
    "pair_sums": 250.3,
    "std_hash": 410.9,
    "by_offset": 256.8
   },
   {
    "n": 10,
    "brute_force": 5344.1,
    "three_loops": 15960.6,
    "sorted_sums": 3156.5,
    "pair_sums": 2228.6,
    "std_hash": 4184.9,
    "by_offset": 2255.3
   },
   {
    "n": 30,
    "brute_force": 303119.6,
    "three_loops": 409063.6,
    "sorted_sums": 33470.3,
    "pair_sums": 14540.7,
    "std_hash": 32118.5,
    "by_offset": 14505.8
   },
   {
    "n": 50,
    "brute_force": 1390873,
    "three_loops": 2100635,
    "sorted_sums": 99046.1,
    "pair_sums": 41702.7,
    "std_hash": 91086,
    "by_offset": 41823.4
   },
   {
    "n": 100,
    "brute_force": 20737264.5,
    "three_loops": 17209022,
    "sorted_sums": 436891.6,
    "pair_sums": 171262.8,
    "std_hash": 366951.2,
    "by_offset": 171350
   },
   {
    "n": 200,
    "brute_force": null,
    "three_loops": 140326709,
    "sorted_sums": 1992659.7,
    "pair_sums": 813121.8,
    "std_hash": 1619400,
    "by_offset": 813331.2
   }
  ],
  "narrow": [
   {
    "n": 3,
    "brute_force": 195.8,
    "three_loops": 583.4,
    "sorted_sums": 346.3,
    "pair_sums": 251.6,
    "std_hash": 417.9,
    "by_offset": 266.8
   },
   {
    "n": 10,
    "brute_force": 5387.3,
    "three_loops": 17375.9,
    "sorted_sums": 3243.1,
    "pair_sums": 2294.1,
    "std_hash": 4538.2,
    "by_offset": 580.3
   },
   {
    "n": 30,
    "brute_force": 302568.5,
    "three_loops": 445030,
    "sorted_sums": 31159.8,
    "pair_sums": 16959.9,
    "std_hash": 34649.6,
    "by_offset": 2811.2
   },
   {
    "n": 50,
    "brute_force": 1401069.5,
    "three_loops": 2248237.2,
    "sorted_sums": 82074.4,
    "pair_sums": 39135.4,
    "std_hash": 87856,
    "by_offset": 7276.6
   },
   {
    "n": 100,
    "brute_force": 20579395.5,
    "three_loops": 18364698,
    "sorted_sums": 268216.6,
    "pair_sums": 141987.3,
    "std_hash": 343445,
    "by_offset": 29262.1
   },
   {
    "n": 200,
    "brute_force": null,
    "three_loops": 156068996,
    "sorted_sums": 894525,
    "pair_sums": 568192.1,
    "std_hash": 1485846.7,
    "by_offset": 106771
   }
  ],
  "equal": [
   {
    "n": 3,
    "brute_force": 195.9,
    "three_loops": 618.1,
    "sorted_sums": 182.7,
    "pair_sums": 221.6,
    "std_hash": 398.2,
    "by_offset": 130.2
   },
   {
    "n": 10,
    "brute_force": 5308.4,
    "three_loops": 16623,
    "sorted_sums": 524.6,
    "pair_sums": 1476.4,
    "std_hash": 3470,
    "by_offset": 481
   },
   {
    "n": 30,
    "brute_force": 302611.3,
    "three_loops": 425737.3,
    "sorted_sums": 3232.9,
    "pair_sums": 10911.3,
    "std_hash": 29165.9,
    "by_offset": 3435.7
   },
   {
    "n": 50,
    "brute_force": 1414268.8,
    "three_loops": 1976655.2,
    "sorted_sums": 7644.6,
    "pair_sums": 30452.4,
    "std_hash": 80833.6,
    "by_offset": 9368.9
   },
   {
    "n": 100,
    "brute_force": 20456376,
    "three_loops": 15642210,
    "sorted_sums": 28980.2,
    "pair_sums": 119543.9,
    "std_hash": 320426,
    "by_offset": 37310.9
   },
   {
    "n": 200,
    "brute_force": null,
    "three_loops": 125674521,
    "sorted_sums": 115924.7,
    "pair_sums": 492395.4,
    "std_hash": 1281332.2,
    "by_offset": 145447.2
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
     "Meet in the middle",
     "susret-na-sredini.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "entry",
     "entry.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
