// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {\n    (1..nums.len()).any(|i| {\n        // Na početku niza nema k prethodnih, pa se staje na nuli.\n        let oldest = i.saturating_sub(k as usize);\n        nums[oldest..i].contains(&nums[i])\n    })\n}\n",
  "last_index": "use std::collections::HashMap;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {\n    // Mesto u tabeli se računa jednim množenjem, kao u zadatku 217.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i32(&mut self, x: i32) {\n            let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i32\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n\n    let mut last: HashMap<i32, i32, BuildHasherDefault<Mix>> =\n        HashMap::with_capacity_and_hasher(nums.len(), Default::default());\n    // Mesto se broji u i32, kao i k: tabela je upola manja nego sa usize.\n    (0..).zip(nums).any(|(i, x)| {\n        // insert upisuje novo mesto i vraća staro. Staro više ne treba:\n        // svakom sledećem broju je novo bliže.\n        last.insert(x, i).is_some_and(|before| i - before <= k)\n    })\n}\n",
  "sort_pairs": "pub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {\n    // Vrednost u gornja 32 bita, mesto u donja: jedno poređenje brojeva\n    // uređuje i po vrednosti i po mestu.\n    let mut pairs: Vec<i64> = (0i64..)\n        .zip(&nums)\n        .map(|(i, &x)| i64::from(x) << 32 | i)\n        .collect();\n    pairs.sort_unstable();\n    pairs.windows(2).any(|w| {\n        let same_value = w[0] >> 32 == w[1] >> 32;\n        // Kad je vrednost ista, gornji bitovi se potru i ostaje razlika\n        // mesta.\n        same_value && w[1] - w[0] <= i64::from(k)\n    })\n}\n",
  "window_set": "use std::collections::HashSet;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {\n    // Mesto u tabeli se računa jednim množenjem, kao u zadatku 217.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i32(&mut self, x: i32) {\n            let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i32\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n\n    let k = k as usize;\n    // U prozoru je najviše k + 1 broj. Dvaput toliko mesta, jer brisanje\n    // ostavlja tragove, a puna tabela bi se zbog njih stalno sređivala.\n    let size = nums.len().min(2 * (k + 1));\n    let mut window: HashSet<i32, BuildHasherDefault<Mix>> =\n        HashSet::with_capacity_and_hasher(size, Default::default());\n    for (i, &x) in nums.iter().enumerate() {\n        // Broj na razdaljini k + 1 više ne sme da se nađe.\n        if i > k {\n            window.remove(&nums[i - k - 1]);\n        }\n        // insert vraća false kad je ista vrednost već u prozoru.\n        if !window.insert(x) {\n            return true;\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 10,
    "brute_force": 58,
    "sort_pairs": 112.4,
    "last_index": 146.1,
    "window_set": 178.5
   },
   {
    "n": 100,
    "brute_force": 815.4,
    "sort_pairs": 1069.7,
    "last_index": 1023.5,
    "window_set": 1481.7
   },
   {
    "n": 1000,
    "brute_force": 43473.4,
    "sort_pairs": 13279.7,
    "last_index": 9877.9,
    "window_set": 12648.3
   },
   {
    "n": 10000,
    "brute_force": 3362072,
    "sort_pairs": 162635,
    "last_index": 106448.6,
    "window_set": 136671
   },
   {
    "n": 100000,
    "brute_force": null,
    "sort_pairs": 1969078.8,
    "last_index": 1601906.2,
    "window_set": 1923579.5
   }
  ],
  "narrow": [
   {
    "n": 10,
    "brute_force": 69.4,
    "sort_pairs": 119,
    "last_index": 152.6,
    "window_set": 138.7
   },
   {
    "n": 100,
    "brute_force": 786.7,
    "sort_pairs": 1070,
    "last_index": 1023.6,
    "window_set": 1708.9
   },
   {
    "n": 1000,
    "brute_force": 7911.6,
    "sort_pairs": 13112.9,
    "last_index": 10228.5,
    "window_set": 17497.2
   },
   {
    "n": 10000,
    "brute_force": 79159.5,
    "sort_pairs": 159530.6,
    "last_index": 103024.8,
    "window_set": 175097.5
   },
   {
    "n": 100000,
    "brute_force": 791455.2,
    "sort_pairs": 1900864.5,
    "last_index": 1591028.8,
    "window_set": 1752581.5
   }
  ],
  "start": [
   {
    "n": 10,
    "brute_force": 23.9,
    "sort_pairs": 114.8,
    "last_index": 66.4,
    "window_set": 62.7
   },
   {
    "n": 100,
    "brute_force": 24.7,
    "sort_pairs": 1008.7,
    "last_index": 119,
    "window_set": 73.4
   },
   {
    "n": 1000,
    "brute_force": 30.2,
    "sort_pairs": 12460,
    "last_index": 152.4,
    "window_set": 152.4
   },
   {
    "n": 10000,
    "brute_force": 80.4,
    "sort_pairs": 152787.8,
    "last_index": 465.8,
    "window_set": 442.9
   },
   {
    "n": 100000,
    "brute_force": 328.3,
    "sort_pairs": 1831585.5,
    "last_index": 25773.1,
    "window_set": 4732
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
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "windows",
     "windows.html"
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
