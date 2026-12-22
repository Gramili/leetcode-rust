// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "pub fn sort_colors(nums: &mut Vec<i32>) {\n    // Dva broja su dovoljna: dvojke su sve što ostane.\n    let zeros = nums.iter().filter(|&&color| color == 0).count();\n    let ones = nums.iter().filter(|&&color| color == 1).count();\n\n    // Niz se deli na tri dela tačne dužine.\n    let (red, rest) = nums.split_at_mut(zeros);\n    let (white, blue) = rest.split_at_mut(ones);\n\n    // Stare vrednosti više nisu potrebne: sve što je o njima trebalo\n    // znati, staje u dva broja.\n    red.fill(0);\n    white.fill(1);\n    blue.fill(2);\n}\n",
  "dutch_flag": "pub fn sort_colors(nums: &mut Vec<i32>) {\n    // [0, low) su nule, [low, mid) jedinice, [high, n) dvojke. Između mid\n    // i high je ono što još nije pogledano.\n    let (mut low, mut mid, mut high) = (0, 0, nums.len());\n\n    while mid < high {\n        match nums[mid] {\n            0 => {\n                // Sa mesta low stiže jedinica, ili sam ovaj element. Oba\n                // su već pogledana, pa mid sme dalje.\n                nums.swap(low, mid);\n                low += 1;\n                mid += 1;\n            }\n            1 => mid += 1,\n            _ => {\n                // Sa desnog kraja stiže nepogledan element, pa mid ostaje.\n                high -= 1;\n                nums.swap(mid, high);\n            }\n        }\n    }\n}\n",
  "neighbours": "pub fn sort_colors(nums: &mut Vec<i32>) {\n    // Dokle niz još može da bude neuređen.\n    let mut end = nums.len();\n\n    while end > 1 {\n        // Mesto poslednje zamene u ovom prolazu.\n        let mut last = 0;\n        for i in 1..end {\n            // Veća boja ide udesno, jedno mesto po zameni.\n            if nums[i - 1] > nums[i] {\n                nums.swap(i - 1, i);\n                last = i;\n            }\n        }\n        // Iza poslednje zamene niko nije bio u pogrešnom redu, pa je taj\n        // deo gotov. Bez ijedne zamene je 0 i petlja staje.\n        end = last;\n    }\n}\n",
  "three_borders": "pub fn sort_colors(nums: &mut Vec<i32>) {\n    // Koliko je dosad nula, i koliko brojeva manjih od 2. To su ujedno i\n    // mesta prve jedinice i prve dvojke.\n    let (mut ones, mut twos) = (0, 0);\n\n    for i in 0..nums.len() {\n        let color = nums[i];\n        // Uređeni deo raste za jedno mesto, i tu za početak staje dvojka.\n        nums[i] = 2;\n        // Manja boja pomera dvojke za mesto udesno: prva od njih postaje\n        // jedinica. Inače se na isto mesto opet upiše dvojka.\n        nums[twos] = if color < 2 { 1 } else { 2 };\n        twos += usize::from(color < 2);\n        // Nula na isti način pomera i jedinice.\n        nums[ones] = if color < 1 { 0 } else { nums[ones] };\n        ones += usize::from(color < 1);\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "neighbours": 2.6,
    "dutch_flag": 8.2,
    "three_borders": 6.6,
    "counting": 12
   },
   {
    "n": 3,
    "neighbours": 14,
    "dutch_flag": 18.4,
    "three_borders": 14.3,
    "counting": 16.5
   },
   {
    "n": 10,
    "neighbours": 114.8,
    "dutch_flag": 55.5,
    "three_borders": 43.7,
    "counting": 27.3
   },
   {
    "n": 30,
    "neighbours": 935.4,
    "dutch_flag": 158.2,
    "three_borders": 114.5,
    "counting": 42.1
   },
   {
    "n": 100,
    "neighbours": 9172.5,
    "dutch_flag": 508,
    "three_borders": 363.7,
    "counting": 84.6
   },
   {
    "n": 300,
    "neighbours": 64675.7,
    "dutch_flag": 1498.1,
    "three_borders": 1068.5,
    "counting": 217.4
   },
   {
    "n": 1000,
    "neighbours": 936491.4,
    "dutch_flag": 4958.9,
    "three_borders": 3652.1,
    "counting": 647.2
   },
   {
    "n": 10000,
    "neighbours": null,
    "dutch_flag": 49425.7,
    "three_borders": 35420.6,
    "counting": 6223.6
   }
  ],
  "sorted": [
   {
    "n": 1,
    "neighbours": 2.6,
    "dutch_flag": 8.5,
    "three_borders": 6.7,
    "counting": 12.3
   },
   {
    "n": 3,
    "neighbours": 5.3,
    "dutch_flag": 12.6,
    "three_borders": 12.2,
    "counting": 16.4
   },
   {
    "n": 10,
    "neighbours": 9.8,
    "dutch_flag": 25.9,
    "three_borders": 26.4,
    "counting": 27.3
   },
   {
    "n": 30,
    "neighbours": 33.5,
    "dutch_flag": 60,
    "three_borders": 66.9,
    "counting": 42.3
   },
   {
    "n": 100,
    "neighbours": 89.6,
    "dutch_flag": 149.3,
    "three_borders": 193.2,
    "counting": 84
   },
   {
    "n": 300,
    "neighbours": 251.1,
    "dutch_flag": 398,
    "three_borders": 551.1,
    "counting": 217.5
   },
   {
    "n": 1000,
    "neighbours": 812.7,
    "dutch_flag": 1273.6,
    "three_borders": 1798.5,
    "counting": 644.6
   },
   {
    "n": 10000,
    "neighbours": null,
    "dutch_flag": 12424.8,
    "three_borders": 17794.4,
    "counting": 6242.2
   }
  ],
  "reversed": [
   {
    "n": 1,
    "neighbours": 2.6,
    "dutch_flag": 8.3,
    "three_borders": 6.6,
    "counting": 12.2
   },
   {
    "n": 3,
    "neighbours": 14.1,
    "dutch_flag": 12.9,
    "three_borders": 11.5,
    "counting": 16.4
   },
   {
    "n": 10,
    "neighbours": 64.3,
    "dutch_flag": 25.5,
    "three_borders": 25.5,
    "counting": 27.3
   },
   {
    "n": 30,
    "neighbours": 481.7,
    "dutch_flag": 57.3,
    "three_borders": 67,
    "counting": 42
   },
   {
    "n": 100,
    "neighbours": 5431.6,
    "dutch_flag": 147.7,
    "three_borders": 192.4,
    "counting": 84.3
   },
   {
    "n": 300,
    "neighbours": 49267.7,
    "dutch_flag": 397.6,
    "three_borders": 547.8,
    "counting": 218.1
   },
   {
    "n": 1000,
    "neighbours": 530305.4,
    "dutch_flag": 1272.3,
    "three_borders": 1792.3,
    "counting": 645.5
   },
   {
    "n": 10000,
    "neighbours": null,
    "dutch_flag": 12390.7,
    "three_borders": 17719.3,
    "counting": 6231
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
     "Brute force",
     "gruba-sila.html"
    ],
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
     "fill",
     "fill.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ]
   ]
  ]
 ]
};
