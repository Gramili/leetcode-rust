// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "append_and_sort": "pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, n: i32) {\n    let (m, n) = (m as usize, n as usize);\n\n    // Iza prvih m brojeva stoji tačno n nula, koliko treba za drugi niz.\n    nums1[m..].copy_from_slice(&nums2[..n]);\n\n    // Sortiranje ne zna da su oba dela već uređena. Brojevi koji su\n    // jednaki se ne razlikuju, pa je dovoljan i nestabilan redosled.\n    nums1.sort_unstable();\n}\n",
  "copy_first": "pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, _n: i32) {\n    // Bez ove kopije bi upis na početak pregazio brojeve koji još nisu\n    // pročitani.\n    let first = nums1[..m as usize].to_vec();\n\n    // Prvi nepročitan broj u svakom od dva niza.\n    let (mut i, mut j) = (0, 0);\n\n    for place in nums1.iter_mut() {\n        // Iz prvog niza se uzima ako u njemu još ima brojeva i ako je\n        // drugi niz potrošen ili nema ništa manje.\n        let second_done = j == nums2.len();\n        if i < first.len() && (second_done || first[i] <= nums2[j]) {\n            *place = first[i];\n            i += 1;\n        } else {\n            *place = nums2[j];\n            j += 1;\n        }\n    }\n}\n",
  "from_end": "pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, n: i32) {\n    // Koliko brojeva iz nums1 još nije raspoređeno.\n    let mut i = m as usize;\n\n    // Brojevi iz nums2 redom, od najvećeg. Ispred broja na mestu j je još\n    // j njegovih, pa je neraspoređenih i + j + 1, a prazno mesto je i + j.\n    for j in (0..n as usize).rev() {\n        let x = nums2[j];\n\n        // Svi iz nums1 koji su veći od x dolaze iza njega. Prepisuju se\n        // udesno, na mesto koje je prazno ili je već pročitano.\n        while i > 0 && nums1[i - 1] > x {\n            nums1[i + j] = nums1[i - 1];\n            i -= 1;\n        }\n\n        // Sada je x najveći od svega što je ostalo.\n        nums1[i + j] = x;\n    }\n\n    // Kad se nums2 potroši, ostatak iz nums1 je već na svom mestu.\n}\n",
  "insert_each": "pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, _n: i32) {\n    // Koliko je mesta u nums1 trenutno popunjeno.\n    let mut filled = m as usize;\n\n    for &x in nums2.iter() {\n        // Popunjeni deo je uređen, pa se mesto nalazi polovljenjem. Iza\n        // jednakih brojeva, da bi se što manje njih pomeralo.\n        let at = nums1[..filled].partition_point(|&y| y <= x);\n\n        // Sve od tog mesta ide za jedno udesno. Ovo je skupi deo: u\n        // najgorem slučaju se pomeri svih m brojeva, i to n puta.\n        nums1.copy_within(at..filled, at + 1);\n        nums1[at] = x;\n        filled += 1;\n    }\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "append_and_sort": 96.3,
    "insert_each": 183.3,
    "copy_first": 120.6,
    "from_end": 86
   },
   {
    "n": 30,
    "append_and_sort": 415,
    "insert_each": 648.4,
    "copy_first": 315.1,
    "from_end": 243.5
   },
   {
    "n": 100,
    "append_and_sort": 1909.2,
    "insert_each": 2846,
    "copy_first": 1001.7,
    "from_end": 792.9
   },
   {
    "n": 200,
    "append_and_sort": 4396.9,
    "insert_each": 7138.4,
    "copy_first": 1975.4,
    "from_end": 1578.3
   },
   {
    "n": 1000,
    "append_and_sort": 27023.8,
    "insert_each": 82752.7,
    "copy_first": 9742.4,
    "from_end": 7832.9
   },
   {
    "n": 3000,
    "append_and_sort": 91256.8,
    "insert_each": 558097.8,
    "copy_first": 29561.9,
    "from_end": 23566.6
   },
   {
    "n": 10000,
    "append_and_sort": 342997.2,
    "insert_each": 5750312.2,
    "copy_first": 97393.3,
    "from_end": 78143.4
   }
  ],
  "apart": [
   {
    "n": 10,
    "append_and_sort": 97.5,
    "insert_each": 171.1,
    "copy_first": 49.5,
    "from_end": 23.4
   },
   {
    "n": 30,
    "append_and_sort": 316.9,
    "insert_each": 633.1,
    "copy_first": 103.8,
    "from_end": 64.5
   },
   {
    "n": 100,
    "append_and_sort": 1427.5,
    "insert_each": 3362.1,
    "copy_first": 295.3,
    "from_end": 190.1
   },
   {
    "n": 200,
    "append_and_sort": 3328.4,
    "insert_each": 9369.6,
    "copy_first": 556.2,
    "from_end": 355.4
   },
   {
    "n": 1000,
    "append_and_sort": 20632.7,
    "insert_each": 134252.9,
    "copy_first": 2624.8,
    "from_end": 1674.5
   },
   {
    "n": 3000,
    "append_and_sort": 72205.7,
    "insert_each": 1004839.2,
    "copy_first": 7815.5,
    "from_end": 4980.4
   },
   {
    "n": 10000,
    "append_and_sort": 273578.2,
    "insert_each": 12970293.5,
    "copy_first": 26162.1,
    "from_end": 16318.5
   }
  ],
  "short": [
   {
    "n": 10,
    "append_and_sort": 25.5,
    "insert_each": 26.1,
    "copy_first": 43,
    "from_end": 18.4
   },
   {
    "n": 30,
    "append_and_sort": 183,
    "insert_each": 77.3,
    "copy_first": 93.2,
    "from_end": 53
   },
   {
    "n": 100,
    "append_and_sort": 869.3,
    "insert_each": 317.8,
    "copy_first": 252.2,
    "from_end": 167.2
   },
   {
    "n": 200,
    "append_and_sort": 2194.4,
    "insert_each": 762.9,
    "copy_first": 479.3,
    "from_end": 326.3
   },
   {
    "n": 1000,
    "append_and_sort": 13107.7,
    "insert_each": 8521,
    "copy_first": 2292.9,
    "from_end": 1604.7
   },
   {
    "n": 3000,
    "append_and_sort": 43732.1,
    "insert_each": 55496.7,
    "copy_first": 6814.9,
    "from_end": 4807
   },
   {
    "n": 10000,
    "append_and_sort": 163689.5,
    "insert_each": 572993.6,
    "copy_first": 22791.5,
    "from_end": 15747.8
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "copy_within",
     "copy-within.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
