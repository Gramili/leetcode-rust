// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_map": "use std::collections::BTreeMap;\n\npub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    // Uređena mapa „vrednost -> koliko puta“ čita se od najmanje ka\n    // najvećoj, pa rezultat izlazi u traženom redosledu.\n    let mut counts = BTreeMap::new();\n    for &value in nums.iter() {\n        *counts.entry(value).or_insert(0) += 1;\n    }\n\n    let mut write = 0;\n    for (value, count) in counts {\n        // Od jednog primerka ostaje jedan, od dva ili više ostaju dva.\n        let keep = count.min(2);\n        nums[write..write + keep].fill(value);\n        write += keep;\n    }\n\n    write as i32\n}\n",
  "jump_groups": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    let n = nums.len();\n    let mut read = 0;\n    let mut write = 0;\n\n    while read < n {\n        // read uvek stoji na početku nove grupe.\n        let value = nums[read];\n\n        // Skači 1, 2, 4, 8... mesta dok se još vidi ista vrednost.\n        let mut step = 1;\n        while read + step < n && nums[read + step] == value {\n            step *= 2;\n        }\n\n        // Granica je između poslednjeg uspešnog skoka i ovog koji je\n        // promašio. Tu se traži polovljenjem.\n        let from = read + step / 2;\n        let to = n.min(read + step);\n        let end = from + nums[from..to].partition_point(|&x| x == value);\n\n        // Od grupe ostaju jedan ili dva primerka.\n        let keep = (end - read).min(2);\n        nums[write..write + keep].fill(value);\n        write += keep;\n        read = end;\n    }\n\n    write as i32\n}\n",
  "shift_left": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    // Prva dva broja uvek ostaju, koja god da su.\n    let mut i = 2;\n\n    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.\n    while i < nums.len() {\n        // Niz je sortiran: ako je broj jednak onom dva mesta ranije,\n        // onda je i onaj između njih isti, pa su to tri jednaka.\n        if nums[i] == nums[i - 2] {\n            // Sve iza mesta i prelazi za jedno mesto ulevo.\n            nums.remove(i);\n            // Mesto i se ne menja: na njemu je sada neproveren broj.\n        } else {\n            i += 1;\n        }\n    }\n\n    nums.len() as i32\n}\n",
  "two_back": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    // Niz je sortiran, pa su tri uzastopna broja jednaka čim su jednaki\n    // prvi i treći. Dok takva trojka ne naiđe, ništa ne treba menjati.\n    let Some(first) = nums.windows(3).position(|w| w[0] == w[2]) else {\n        return nums.len() as i32;\n    };\n\n    // Treći iz te trojke je prvi višak, i njegovo mesto se prvo puni.\n    let mut write = first + 2;\n\n    // Poslednja dva pročitana broja. Pamte se sa strane, jer njihova\n    // mesta u nizu možda budu prebrisana pre nego što zatrebaju.\n    let (mut two_back, mut one_back) = (nums[first], nums[first + 1]);\n\n    for read in first + 2..nums.len() {\n        let value = nums[read];\n\n        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,\n        // pa se ništa ne gubi.\n        nums[write] = value;\n\n        // Upis važi ako ovo nije treći jednak broj: true je 1, a false\n        // je 0. Kad ne važi, sledeći upis ide preko njega.\n        write += usize::from(value != two_back);\n\n        // Prozor od dva broja se pomera za jedno mesto.\n        (two_back, one_back) = (one_back, value);\n    }\n\n    write as i32\n}\n"
 },
 "bench": {
  "full": [
   {
    "n": 10,
    "shift_left": 9.2,
    "count_map": 221.4,
    "jump_groups": 50.9,
    "two_back": 6.8
   },
   {
    "n": 30,
    "shift_left": 25.1,
    "count_map": 857.3,
    "jump_groups": 152.5,
    "two_back": 17
   },
   {
    "n": 100,
    "shift_left": 88.9,
    "count_map": 3743.7,
    "jump_groups": 491.2,
    "two_back": 62.6
   },
   {
    "n": 300,
    "shift_left": 250.3,
    "count_map": 14856.4,
    "jump_groups": 1466.3,
    "two_back": 173.5
   },
   {
    "n": 1000,
    "shift_left": 842.2,
    "count_map": 61140.3,
    "jump_groups": 4938.2,
    "two_back": 650.6
   },
   {
    "n": 3000,
    "shift_left": 4197.1,
    "count_map": 195290.1,
    "jump_groups": 15508.5,
    "two_back": 3101.4
   },
   {
    "n": 10000,
    "shift_left": 181992.9,
    "count_map": 698672.4,
    "jump_groups": 56223.9,
    "two_back": 10730.4
   },
   {
    "n": 30000,
    "shift_left": 10188931,
    "count_map": 2019968.3,
    "jump_groups": 174842.1,
    "two_back": 32532
   }
  ],
  "hundred": [
   {
    "n": 10,
    "shift_left": 9.3,
    "count_map": 223.6,
    "jump_groups": 51.8,
    "two_back": 6.8
   },
   {
    "n": 30,
    "shift_left": 26.2,
    "count_map": 926.5,
    "jump_groups": 161.9,
    "two_back": 18.5
   },
   {
    "n": 100,
    "shift_left": 137.4,
    "count_map": 3793.3,
    "jump_groups": 569.8,
    "two_back": 108.1
   },
   {
    "n": 300,
    "shift_left": 1677.4,
    "count_map": 13099.1,
    "jump_groups": 1746.4,
    "two_back": 329.4
   },
   {
    "n": 1000,
    "shift_left": 35016.4,
    "count_map": 34795.7,
    "jump_groups": 2970.4,
    "two_back": 1078
   },
   {
    "n": 3000,
    "shift_left": 400114.1,
    "count_map": 77814.2,
    "jump_groups": 3998,
    "two_back": 3257.5
   },
   {
    "n": 10000,
    "shift_left": 5062933.8,
    "count_map": 204516.8,
    "jump_groups": 5330.8,
    "two_back": 10897.4
   },
   {
    "n": 30000,
    "shift_left": 53029783,
    "count_map": 570016.9,
    "jump_groups": 8617.1,
    "two_back": 32673.9
   }
  ],
  "few": [
   {
    "n": 10,
    "shift_left": 32.3,
    "count_map": 171.3,
    "jump_groups": 50.7,
    "two_back": 18.6
   },
   {
    "n": 30,
    "shift_left": 147.4,
    "count_map": 333.8,
    "jump_groups": 77.6,
    "two_back": 32.4
   },
   {
    "n": 100,
    "shift_left": 944.1,
    "count_map": 937.6,
    "jump_groups": 99.5,
    "two_back": 110
   },
   {
    "n": 300,
    "shift_left": 5598.1,
    "count_map": 2736.3,
    "jump_groups": 142.5,
    "two_back": 324.6
   },
   {
    "n": 1000,
    "shift_left": 53799.6,
    "count_map": 9251,
    "jump_groups": 229.6,
    "two_back": 1076.4
   },
   {
    "n": 3000,
    "shift_left": 454464.9,
    "count_map": 27798,
    "jump_groups": 367.2,
    "two_back": 3253.9
   },
   {
    "n": 10000,
    "shift_left": 5272943.4,
    "count_map": 92779.6,
    "jump_groups": 559,
    "two_back": 10895.7
   },
   {
    "n": 30000,
    "shift_left": 53607319,
    "count_map": 280091.9,
    "jump_groups": 929.5,
    "two_back": 32682.4
   }
  ],
  "distinct": [
   {
    "n": 10,
    "shift_left": 9.3,
    "count_map": 221.4,
    "jump_groups": 51,
    "two_back": 6.8
   },
   {
    "n": 30,
    "shift_left": 25.2,
    "count_map": 892.3,
    "jump_groups": 153.1,
    "two_back": 17.1
   },
   {
    "n": 100,
    "shift_left": 88.9,
    "count_map": 3634.6,
    "jump_groups": 490.6,
    "two_back": 62.7
   },
   {
    "n": 300,
    "shift_left": 249.8,
    "count_map": 15171,
    "jump_groups": 1455,
    "two_back": 172
   },
   {
    "n": 1000,
    "shift_left": 812.2,
    "count_map": 62112.4,
    "jump_groups": 4836.9,
    "two_back": 553.8
   },
   {
    "n": 3000,
    "shift_left": 2419.8,
    "count_map": 196934.4,
    "jump_groups": 14441.2,
    "two_back": 1645.2
   },
   {
    "n": 10000,
    "shift_left": 8073.2,
    "count_map": 712213.9,
    "jump_groups": 47977.1,
    "two_back": 5494.6
   },
   {
    "n": 30000,
    "shift_left": 24279.9,
    "count_map": 2360637.7,
    "jump_groups": 143943,
    "two_back": 16437.8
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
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
     "entry",
     "entry.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
