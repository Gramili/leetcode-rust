// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_triples": "pub fn find132pattern(nums: Vec<i32>) -> bool {\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            // Srednji mora da bude veći od prvog, inače između njih\n            // nema mesta ni za jedan broj.\n            if nums[j] <= nums[i] {\n                continue;\n            }\n            for k in j + 1..nums.len() {\n                if nums[i] < nums[k] && nums[k] < nums[j] {\n                    return true;\n                }\n            }\n        }\n    }\n    false\n}\n",
  "lowest_left": "pub fn find132pattern(nums: Vec<i32>) -> bool {\n    // Najmanji broj levo od sredine; pre prvog nema nijednog.\n    let mut lowest = i32::MAX;\n    for (j, &high) in nums.iter().enumerate() {\n        if lowest < high {\n            // Najmanji levo ostavlja najširi razmak, pa druge ne treba\n            // ni probati.\n            let between = |&x: &i32| lowest < x && x < high;\n            if nums[j + 1..].iter().any(between) {\n                return true;\n            }\n        }\n        lowest = lowest.min(high);\n    }\n    false\n}\n",
  "monotonic_stack": "pub fn find132pattern(mut nums: Vec<i32>) -> bool {\n    // Na steku su brojevi koji još nemaju većeg levo od sebe, najmanji na\n    // vrhu. Zauzima nums[top..]; brojeva na njemu nikad nema više nego\n    // pročitanih, pa se ne piše preko onoga što tek treba pročitati.\n    let mut top = nums.len();\n    // Najveći broj za koji je veći levo od njega već nađen.\n    let mut two: Option<i32> = None;\n    for i in (0..nums.len()).rev() {\n        let x = nums[i];\n        // Manji od dvojke: x je „jedan“, a „tri“ stoji između njih.\n        // None je manje od svakog Some, pa bez dvojke ovo ne prolazi.\n        if Some(x) < two {\n            return true;\n        }\n        // x je veći od vrha, dakle „tri“ za njega. Skidaju se od\n        // najmanjeg, pa poslednji skinut ostaje najveći.\n        while top < nums.len() && nums[top] < x {\n            two = Some(nums[top]);\n            top += 1;\n        }\n        // Stavljanje na stek: vrh se pomera za jedno mesto levo.\n        top -= 1;\n        nums[top] = x;\n    }\n    false\n}\n",
  "ordered_right": "use std::collections::BTreeSet;\n\npub fn find132pattern(nums: Vec<i32>) -> bool {\n    // lowest[j]: najmanji među brojevima od početka do mesta j.\n    let mut lowest = nums.clone();\n    for j in 1..lowest.len() {\n        lowest[j] = lowest[j].min(lowest[j - 1]);\n    }\n    // Sredina ide zdesna nalevo, pa skup samo raste.\n    let mut right = BTreeSet::new();\n    for (&high, &low) in nums.iter().zip(&lowest).rev() {\n        // Kad je low jednako high, levo nema manjeg, i razmak je prazan.\n        // Donja granica preko high bi inače bila greška pri radu.\n        if low < high && right.range(low + 1..high).next().is_some() {\n            return true;\n        }\n        right.insert(high);\n    }\n    false\n}\n"
 },
 "bench": {
  "rising": [
   {
    "n": 10,
    "all_triples": 189.4,
    "lowest_left": 61.1,
    "ordered_right": 325.9,
    "monotonic_stack": 39.8
   },
   {
    "n": 100,
    "all_triples": 181095.8,
    "lowest_left": 4967,
    "ordered_right": 4506.8,
    "monotonic_stack": 198.1
   },
   {
    "n": 1000,
    "all_triples": 160746860.7,
    "lowest_left": 465839.3,
    "ordered_right": 61790.8,
    "monotonic_stack": 1666
   },
   {
    "n": 10000,
    "all_triples": null,
    "lowest_left": 45718190,
    "ordered_right": 670117.2,
    "monotonic_stack": 16340.7
   },
   {
    "n": 100000,
    "all_triples": null,
    "lowest_left": null,
    "ordered_right": 7785802,
    "monotonic_stack": 157897.7
   },
   {
    "n": 200000,
    "all_triples": null,
    "lowest_left": null,
    "ordered_right": 16342194,
    "monotonic_stack": 316026.7
   }
  ],
  "without": [
   {
    "n": 10,
    "all_triples": 178.6,
    "lowest_left": 72.4,
    "ordered_right": 383.2,
    "monotonic_stack": 91
   },
   {
    "n": 100,
    "all_triples": 21634.7,
    "lowest_left": 2825.6,
    "ordered_right": 7933.3,
    "monotonic_stack": 841.4
   },
   {
    "n": 1000,
    "all_triples": 2825970.8,
    "lowest_left": 235891.3,
    "ordered_right": 111054.4,
    "monotonic_stack": 8334.7
   },
   {
    "n": 10000,
    "all_triples": null,
    "lowest_left": 22929544,
    "ordered_right": 1302248.8,
    "monotonic_stack": 83181
   },
   {
    "n": 100000,
    "all_triples": null,
    "lowest_left": null,
    "ordered_right": 15354757,
    "monotonic_stack": 827117.4
   },
   {
    "n": 200000,
    "all_triples": null,
    "lowest_left": null,
    "ordered_right": 31678235,
    "monotonic_stack": 1652968.7
   }
  ],
  "random": [
   {
    "n": 10,
    "all_triples": 59.9,
    "lowest_left": 40.4,
    "ordered_right": 153.6,
    "monotonic_stack": 50
   },
   {
    "n": 100,
    "all_triples": 67.3,
    "lowest_left": 54.2,
    "ordered_right": 230.8,
    "monotonic_stack": 68.1
   },
   {
    "n": 1000,
    "all_triples": 152,
    "lowest_left": 107,
    "ordered_right": 891.6,
    "monotonic_stack": 122.1
   },
   {
    "n": 10000,
    "all_triples": 652.3,
    "lowest_left": 604.8,
    "ordered_right": 8483.9,
    "monotonic_stack": 613.2
   },
   {
    "n": 100000,
    "all_triples": 1243.1,
    "lowest_left": 1218,
    "ordered_right": 227667.5,
    "monotonic_stack": 1240.4
   },
   {
    "n": 200000,
    "all_triples": 1310.1,
    "lowest_left": 1240.3,
    "ordered_right": 627084,
    "monotonic_stack": 1271.1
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
     "Stack",
     "stek.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
