// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_target": "/// Za svaki cilj ceo niz iznova: vreme O(n²), dodatna memorija O(1).\npub fn min_moves2(nums: Vec<i32>) -> i32 {\n    let mut best = i64::MAX;\n    for &target in &nums {\n        // Za loš cilj zbir ide i do 2·10^14, pa mora u i64. Samo za\n        // najbolji cilj zadatak obećava da staje u 32 bita.\n        let moves: i64 = nums.iter().map(|x| i64::from(x.abs_diff(target))).sum();\n        best = best.min(moves);\n    }\n    best as i32\n}\n",
  "quickselect": "use std::cmp::Ordering;\n\n/// U proseku O(n), u najgorem slučaju O(n²). Dodatna memorija O(1).\npub fn min_moves2(mut nums: Vec<i32>) -> i32 {\n    // Mesto srednjeg broja kad bi niz bio uređen.\n    let half = nums.len() / 2;\n    // Traženo mesto je uvek u [from, to).\n    let (mut from, mut to) = (0, nums.len());\n    let mut seed = 5_u32;\n    let median = loop {\n        // Nasumičan pivot: nijedan običan redosled ulaza nije loš.\n        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        let pick = from + ((seed as u64 * (to - from) as u64) >> 32) as usize;\n        let pivot = nums[pick];\n\n        // [from, less) manji, [less, i) jednaki, [more, to) veći;\n        // [i, more) još nije pregledano.\n        let (mut less, mut i, mut more) = (from, from, to);\n        while i < more {\n            match nums[i].cmp(&pivot) {\n                Ordering::Less => {\n                    nums.swap(less, i);\n                    less += 1;\n                    i += 1;\n                }\n                Ordering::Equal => i += 1,\n                Ordering::Greater => {\n                    // Broj koji dođe sa kraja nije pregledan: i ostaje.\n                    more -= 1;\n                    nums.swap(i, more);\n                }\n            }\n        }\n\n        if half < less {\n            to = less;\n        } else if half >= more {\n            from = more;\n        } else {\n            // Sredina je među jednakima, dakle ona je pivot.\n            break pivot;\n        }\n    };\n    nums.iter().map(|x| (x - median).abs()).sum()\n}\n",
  "select_nth": "/// Vreme O(n) i u najgorem slučaju, dodatna memorija O(1).\npub fn min_moves2(mut nums: Vec<i32>) -> i32 {\n    // Kad je brojeva paran broj, srednja su dva, i oba su jednako dobra.\n    let half = nums.len() / 2;\n    // Na mesto half dođe onaj koji bi tu stajao u uređenom nizu.\n    let (_, &mut median, _) = nums.select_nth_unstable(half);\n    // Razlika je najviše 2·10^9 i staje u i32. Međuzbir samo raste, pa\n    // ne može da pređe odgovor, a on po zadatku staje.\n    nums.iter().map(|x| (x - median).abs()).sum()\n}\n",
  "two_ends": "/// Medijana se nigde ne računa: dovoljne su razlike parova. O(n log n).\npub fn min_moves2(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n    let mut moves = 0;\n    let mut rest = nums.as_slice();\n    // Skida se po jedan broj sa oba kraja. Kad ostane jedan ili nijedan,\n    // nema više para: srednji broj je već na cilju.\n    while let [low, middle @ .., high] = rest {\n        // Gde god da se nađu između, zajedno pređu tačno ovoliko.\n        moves += high - low;\n        rest = middle;\n    }\n    moves\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_target": 79.9,
    "two_ends": 99.4,
    "quickselect": 141.5,
    "select_nth": 98.1,
    "checked": 101
   },
   {
    "n": 100,
    "every_target": 3952.5,
    "two_ends": 878.1,
    "quickselect": 1351.3,
    "select_nth": 415,
    "checked": 420.4
   },
   {
    "n": 1000,
    "every_target": 384736.6,
    "two_ends": 11464.8,
    "quickselect": 12742.1,
    "select_nth": 2565,
    "checked": 2567.6
   },
   {
    "n": 10000,
    "every_target": 38389164,
    "two_ends": 150370.2,
    "quickselect": 124858.4,
    "select_nth": 22329.2,
    "checked": 22276.8
   },
   {
    "n": 100000,
    "every_target": null,
    "two_ends": 1673000.5,
    "quickselect": 1161426.7,
    "select_nth": 197811.5,
    "checked": 197514.5
   }
  ],
  "sorted": [
   {
    "n": 10,
    "every_target": 80.7,
    "two_ends": 27.4,
    "quickselect": 58.4,
    "select_nth": 30,
    "checked": 25.4
   },
   {
    "n": 100,
    "every_target": 3953.8,
    "two_ends": 99.1,
    "quickselect": 604.7,
    "select_nth": 248.5,
    "checked": 104.2
   },
   {
    "n": 1000,
    "every_target": 381803.4,
    "two_ends": 662.3,
    "quickselect": 5896.4,
    "select_nth": 2145.8,
    "checked": 767.8
   },
   {
    "n": 10000,
    "every_target": 38532680,
    "two_ends": 6201.9,
    "quickselect": 59918.6,
    "select_nth": 23357.5,
    "checked": 8764
   },
   {
    "n": 100000,
    "every_target": null,
    "two_ends": 64590.9,
    "quickselect": 612226.4,
    "select_nth": 193656.1,
    "checked": 76437.6
   }
  ],
  "few": [
   {
    "n": 10,
    "every_target": 79.9,
    "two_ends": 98.9,
    "quickselect": 122.3,
    "select_nth": 97.2,
    "checked": 99.7
   },
   {
    "n": 100,
    "every_target": 3952.5,
    "two_ends": 665.9,
    "quickselect": 921.3,
    "select_nth": 305.3,
    "checked": 313
   },
   {
    "n": 1000,
    "every_target": 381794.8,
    "two_ends": 3538.8,
    "quickselect": 8499.8,
    "select_nth": 2096.9,
    "checked": 2104.6
   },
   {
    "n": 10000,
    "every_target": 38460329,
    "two_ends": 32503.3,
    "quickselect": 84795.4,
    "select_nth": 18398.6,
    "checked": 18391.2
   },
   {
    "n": 100000,
    "every_target": null,
    "two_ends": 321512.6,
    "quickselect": 792205.8,
    "select_nth": 177084.1,
    "checked": 180847.2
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
     "Math",
     "matematika.html"
    ],
    [
     "Median",
     "medijana.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dutch national flag",
     "holandska-zastava.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
