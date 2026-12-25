// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "/// O(n + R), gde je R najveća vrednost u nizu (ovde do 5.000).\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    let Some(&top) = nums.iter().max() else {\n        return;\n    };\n    // brojač za svaku vrednost od 0 do najveće\n    let mut left = vec![0; top as usize + 1];\n    for &x in nums.iter() {\n        left[x as usize] += 1;\n    }\n\n    let n = nums.len();\n    let mut value = top as usize;\n    // mesta redom kojim se pune: 1, 3, 5, ... pa 0, 2, 4, ...\n    for i in (1..n).step_by(2).chain((0..n).step_by(2)) {\n        // sledeća manja vrednost koje još ima\n        while left[value] == 0 {\n            value -= 1;\n        }\n        left[value] -= 1;\n        nums[i] = value as i32;\n    }\n}\n",
  "median_partition": "/// O(n), u mestu.\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    let n = nums.len();\n    if n < 2 {\n        return;\n    }\n    let peaks = n / 2;\n    let median = *nums.select_nth_unstable(peaks).1;\n    // k-to mesto po redu: prvo svi vrhovi, pa sve doline\n    let place = |k: usize| {\n        if k < peaks {\n            2 * k + 1\n        } else {\n            2 * (k - peaks)\n        }\n    };\n\n    // Po tom redu: [0, low) su veći, [low, mid) jednaki medijani,\n    // [mid, high) nepregledani, a od high do kraja manji.\n    let (mut low, mut mid, mut high) = (0, 0, n);\n    while mid < high {\n        let x = nums[place(mid)];\n        if x > median {\n            // sa mesta low stiže jednak ili on sam, već pregledan\n            nums.swap(place(low), place(mid));\n            low += 1;\n            mid += 1;\n        } else if x < median {\n            // odavde stiže nepregledan broj, pa mid ostaje\n            high -= 1;\n            nums.swap(place(mid), place(high));\n        } else {\n            mid += 1;\n        }\n    }\n}\n",
  "sorting": "/// O(n log n), uz kopiju niza.\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    let mut sorted = nums.clone();\n    sorted.sort_unstable();\n    // dolina ima za jednu više kad je dužina neparna\n    let (small, large) = sorted.split_at(nums.len().div_ceil(2));\n\n    // Unazad: brojevi oko sredine, koji mogu da budu jednaki, odu\n    // u dolinu na početku i na vrh na kraju, daleko jedan od drugog.\n    let valleys = nums.iter_mut().step_by(2);\n    for (slot, &x) in valleys.zip(small.iter().rev()) {\n        *slot = x;\n    }\n    let peaks = nums.iter_mut().skip(1).step_by(2);\n    for (slot, &x) in peaks.zip(large.iter().rev()) {\n        *slot = x;\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "sorting": 109.7,
    "counting": 2602.1,
    "median_partition": 105.7,
    "copied": 120.8
   },
   {
    "n": 100,
    "sorting": 943,
    "counting": 3921.8,
    "median_partition": 584.7,
    "copied": 535
   },
   {
    "n": 1000,
    "sorting": 12641.8,
    "counting": 12122.2,
    "median_partition": 4437.7,
    "copied": 3834.3
   },
   {
    "n": 10000,
    "sorting": 152644.5,
    "counting": 55793.5,
    "median_partition": 40971.2,
    "copied": 35129.2
   },
   {
    "n": 50000,
    "sorting": 820350.2,
    "counting": 166430.6,
    "median_partition": 198906.8,
    "copied": 174125.1
   }
  ],
  "few": [
   {
    "n": 10,
    "sorting": 102.3,
    "counting": 89,
    "median_partition": 108.3,
    "copied": 113.6
   },
   {
    "n": 100,
    "sorting": 586.4,
    "counting": 529.1,
    "median_partition": 496.8,
    "copied": 440.2
   },
   {
    "n": 1000,
    "sorting": 3540.9,
    "counting": 4581.4,
    "median_partition": 3704.5,
    "copied": 3415
   },
   {
    "n": 10000,
    "sorting": 33052.8,
    "counting": 46087,
    "median_partition": 34420.7,
    "copied": 32184.8
   },
   {
    "n": 50000,
    "sorting": 166737.8,
    "counting": 230454.9,
    "median_partition": 171486.9,
    "copied": 165466.8
   }
  ],
  "sorted": [
   {
    "n": 10,
    "sorting": 37.7,
    "counting": 2622.7,
    "median_partition": 35.5,
    "copied": 49.8
   },
   {
    "n": 100,
    "sorting": 171,
    "counting": 3912.5,
    "median_partition": 425.6,
    "copied": 403.3
   },
   {
    "n": 1000,
    "sorting": 1349,
    "counting": 12145.5,
    "median_partition": 4139.6,
    "copied": 3562.3
   },
   {
    "n": 10000,
    "sorting": 13035,
    "counting": 57499.8,
    "median_partition": 39840.8,
    "copied": 33975.3
   },
   {
    "n": 50000,
    "sorting": 67750.3,
    "counting": 189077.2,
    "median_partition": 196383.9,
    "copied": 170346.1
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "chain",
     "chain.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
