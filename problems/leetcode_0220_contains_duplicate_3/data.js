// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {\n    (1..nums.len()).any(|i| {\n        let oldest = i.saturating_sub(index_diff as usize);\n        // abs_diff vraća u32, pa razlika uvek staje, ma kakvi da su znaci.\n        nums[oldest..i]\n            .iter()\n            .any(|y| y.abs_diff(nums[i]) <= value_diff as u32)\n    })\n}\n",
  "buckets": "use std::collections::HashMap;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {\n    // Mesto u tabeli se računa jednim množenjem, kao u zadatku 217.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i32(&mut self, x: i32) {\n            let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i32\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n\n    let k = index_diff as usize;\n    let width = value_diff + 1;\n    // Deljenje koje zaokružuje naniže i za negativne. Obično `/` ide ka\n    // nuli, pa bi kanta oko nule bila skoro dvostruko šira.\n    let bucket_of = |x: i32| x.div_euclid(width);\n    // Po kanti najviše jedan broj: drugi bi već bio odgovor.\n    let size = nums.len().min(k + 1);\n    let mut buckets: HashMap<i32, i32, BuildHasherDefault<Mix>> =\n        HashMap::with_capacity_and_hasher(size, Default::default());\n    for (i, &x) in nums.iter().enumerate() {\n        // Broj na razdaljini k + 1 je predaleko, i kanta mu se prazni.\n        if i > k {\n            buckets.remove(&bucket_of(nums[i - k - 1]));\n        }\n        let bucket = bucket_of(x);\n        // Ista kanta: razlika je najviše t, bez provere.\n        if buckets.insert(bucket, x).is_some() {\n            return true;\n        }\n        // Susedna: možda jeste, možda nije, pa se razlika izračuna.\n        for side in [bucket - 1, bucket + 1] {\n            let near = |y: &i32| x.abs_diff(*y) <= value_diff as u32;\n            if buckets.get(&side).is_some_and(near) {\n                return true;\n            }\n        }\n    }\n    false\n}\n",
  "ordered_window": "use std::collections::BTreeSet;\n\npub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {\n    let k = index_diff as usize;\n    let mut window = BTreeSet::new();\n    for (i, &x) in nums.iter().enumerate() {\n        // Broj na razdaljini k + 1 je predaleko.\n        if i > k {\n            window.remove(&nums[i - k - 1]);\n        }\n        // Granice staju na ivici tipa i za najveće i32 vrednosti.\n        let low = x.saturating_sub(value_diff);\n        let high = x.saturating_add(value_diff);\n        // Dovoljan je prvi iz opsega; ostali se i ne traže.\n        if window.range(low..=high).next().is_some() {\n            return true;\n        }\n        window.insert(x);\n    }\n    false\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 10,
    "brute_force": 60.3,
    "ordered_window": 421.3,
    "buckets": 349.8
   },
   {
    "n": 100,
    "brute_force": 3732.5,
    "ordered_window": 8889,
    "buckets": 4097.8
   },
   {
    "n": 1000,
    "brute_force": 323060.9,
    "ordered_window": 135071.7,
    "buckets": 32207.5
   },
   {
    "n": 10000,
    "brute_force": 31942680.3,
    "ordered_window": 1762927.9,
    "buckets": 396989.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "ordered_window": 22667715,
    "buckets": 5198504.2
   }
  ],
  "narrow": [
   {
    "n": 10,
    "brute_force": 69.2,
    "ordered_window": 360.4,
    "buckets": 273.9
   },
   {
    "n": 100,
    "brute_force": 1013.2,
    "ordered_window": 5856.8,
    "buckets": 3787.6
   },
   {
    "n": 1000,
    "brute_force": 10365.7,
    "ordered_window": 60170.2,
    "buckets": 39885.8
   },
   {
    "n": 10000,
    "brute_force": 103904.8,
    "ordered_window": 601262.2,
    "buckets": 400345.6
   },
   {
    "n": 100000,
    "brute_force": 1044617.5,
    "ordered_window": 6017266,
    "buckets": 4007175
   }
  ],
  "start": [
   {
    "n": 10,
    "brute_force": 17.8,
    "ordered_window": 49.6,
    "buckets": 78.2
   },
   {
    "n": 100,
    "brute_force": 24.8,
    "ordered_window": 57.6,
    "buckets": 94.1
   },
   {
    "n": 1000,
    "brute_force": 30.6,
    "ordered_window": 64.3,
    "buckets": 152.5
   },
   {
    "n": 10000,
    "brute_force": 78.2,
    "ordered_window": 112.3,
    "buckets": 328
   },
   {
    "n": 100000,
    "brute_force": 315.3,
    "ordered_window": 372.3,
    "buckets": 2552.3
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ],
    [
     "Value buckets",
     "kante-po-vrednosti.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BTreeSet",
     "btreeset.html"
    ],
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "div_euclid",
     "div-euclid.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
