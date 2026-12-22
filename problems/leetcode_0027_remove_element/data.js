// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "filtered_copy": "pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {\n    // Nov niz dobija samo ono što ostaje, istim redom.\n    let kept: Vec<_> = nums.iter().copied().filter(|&x| x != val).collect();\n\n    // Zadatak gleda stari niz, pa rezultat mora da se vrati u njega.\n    nums[..kept.len()].copy_from_slice(&kept);\n\n    kept.len() as i32\n}\n",
  "read_write": "pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {\n    // Toliko brojeva je do sada zadržano, i tu ide sledeći.\n    let mut write = 0;\n\n    for read in 0..nums.len() {\n        let value = nums[read];\n\n        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,\n        // pa se ništa ne gubi.\n        nums[write] = value;\n\n        // Upis važi samo ako broj ostaje: true je 1, false je 0.\n        // Ako mesto ne napreduje, sledeći upis ide preko ovog.\n        write += usize::from(value != val);\n    }\n\n    write as i32\n}\n",
  "shift_left": "pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {\n    let mut i = 0;\n\n    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.\n    while i < nums.len() {\n        if nums[i] == val {\n            // Sve iza mesta i prelazi za jedno mesto ulevo.\n            nums.remove(i);\n            // Mesto i se ne menja: na njemu je sada sledeći broj,\n            // a i on može da bude val.\n        } else {\n            i += 1;\n        }\n    }\n\n    nums.len() as i32\n}\n",
  "swap_with_last": "pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {\n    let mut i = 0;\n\n    while i < nums.len() {\n        if nums[i] == val {\n            // Poslednji broj prelazi na mesto i. Ništa se ne pomera.\n            nums.swap_remove(i);\n            // Mesto i ostaje isto: broj koji je stigao sa kraja\n            // još nije proveren.\n        } else {\n            i += 1;\n        }\n    }\n\n    nums.len() as i32\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 10,
    "shift_left": 54.8,
    "filtered_copy": 85.7,
    "swap_with_last": 39.9,
    "read_write": 11.4
   },
   {
    "n": 30,
    "shift_left": 184.9,
    "filtered_copy": 226.9,
    "swap_with_last": 116,
    "read_write": 27.3
   },
   {
    "n": 100,
    "shift_left": 814.2,
    "filtered_copy": 578.1,
    "swap_with_last": 371,
    "read_write": 88.9
   },
   {
    "n": 300,
    "shift_left": 3931.4,
    "filtered_copy": 1491.2,
    "swap_with_last": 1075.7,
    "read_write": 251.7
   },
   {
    "n": 1000,
    "shift_left": 30918.3,
    "filtered_copy": 3742.2,
    "swap_with_last": 3563.1,
    "read_write": 823.1
   },
   {
    "n": 3000,
    "shift_left": 238625.5,
    "filtered_copy": 10390.9,
    "swap_with_last": 10641.3,
    "read_write": 2516.6
   },
   {
    "n": 10000,
    "shift_left": 2677214.4,
    "filtered_copy": 34663.4,
    "swap_with_last": 35493.3,
    "read_write": 8241.7
   }
  ],
  "rare": [
   {
    "n": 10,
    "shift_left": 10.7,
    "filtered_copy": 148.8,
    "swap_with_last": 11.3,
    "read_write": 11.8
   },
   {
    "n": 30,
    "shift_left": 28,
    "filtered_copy": 294.4,
    "swap_with_last": 29.9,
    "read_write": 27.7
   },
   {
    "n": 100,
    "shift_left": 95.2,
    "filtered_copy": 470.7,
    "swap_with_last": 87.8,
    "read_write": 90.2
   },
   {
    "n": 300,
    "shift_left": 328,
    "filtered_copy": 939.9,
    "swap_with_last": 239.5,
    "read_write": 252.4
   },
   {
    "n": 1000,
    "shift_left": 1808.8,
    "filtered_copy": 1873.7,
    "swap_with_last": 790.8,
    "read_write": 827.4
   },
   {
    "n": 3000,
    "shift_left": 11232.5,
    "filtered_copy": 5144.3,
    "swap_with_last": 2342.9,
    "read_write": 2459.8
   },
   {
    "n": 10000,
    "shift_left": 110846.7,
    "filtered_copy": 17261.6,
    "swap_with_last": 7692.6,
    "read_write": 8173.9
   }
  ],
  "most": [
   {
    "n": 10,
    "shift_left": 36.6,
    "filtered_copy": 14.4,
    "swap_with_last": 12.1,
    "read_write": 11.3
   },
   {
    "n": 30,
    "shift_left": 178.9,
    "filtered_copy": 36.9,
    "swap_with_last": 35.4,
    "read_write": 27.3
   },
   {
    "n": 100,
    "shift_left": 1016.6,
    "filtered_copy": 98.1,
    "swap_with_last": 101,
    "read_write": 89.5
   },
   {
    "n": 300,
    "shift_left": 5902.2,
    "filtered_copy": 264,
    "swap_with_last": 283.2,
    "read_write": 252.2
   },
   {
    "n": 1000,
    "shift_left": 53191.3,
    "filtered_copy": 831.7,
    "swap_with_last": 914.8,
    "read_write": 824
   },
   {
    "n": 3000,
    "shift_left": 450272.3,
    "filtered_copy": 2265.9,
    "swap_with_last": 2713.8,
    "read_write": 2467.4
   },
   {
    "n": 10000,
    "shift_left": 5209906.2,
    "filtered_copy": 7161.9,
    "swap_with_last": 9031.7,
    "read_write": 8215.4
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
     "retain",
     "retain.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
