// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "extra_copy": "pub fn move_zeroes(nums: &mut Vec<i32>) {\n    // samo ono što nije nula, istim redom\n    let mut moved: Vec<i32> = Vec::with_capacity(nums.len());\n    moved.extend(nums.iter().filter(|&&x| x != 0));\n    // koliko fali do stare dužine, toliko je bilo nula\n    moved.resize(nums.len(), 0);\n    // zadatak gleda stari niz, pa se rezultat vraća u njega\n    nums.copy_from_slice(&moved);\n}\n",
  "remove_push": "pub fn move_zeroes(nums: &mut Vec<i32>) {\n    let mut i = 0;\n    // Svako mesto se gleda jednom. Broj krugova je određen unapred, jer\n    // se nule sa kraja ne smeju ponovo vaditi: petlja ne bi stala.\n    for _ in 0..nums.len() {\n        if nums[i] == 0 {\n            // sve iza mesta i prelazi za jedno mesto ulevo\n            let zero = nums.remove(i);\n            nums.push(zero);\n            // na mestu i je sada nov broj, pa se i ne pomera\n        } else {\n            i += 1;\n        }\n    }\n}\n",
  "swap": "pub fn move_zeroes(nums: &mut Vec<i32>) {\n    // Pre write su sačuvani brojevi, a od write do read samo nule.\n    let mut write = 0;\n    for read in 0..nums.len() {\n        let keep = nums[read] != 0;\n        // Zamena bez pitanja. Kad je na mestu read nula, menjaju se dve\n        // nule, ili mesto samo sa sobom, pa se ne menja ništa.\n        nums.swap(write, read);\n        // granica se pomera samo kad je stigao broj\n        write += usize::from(keep);\n    }\n}\n",
  "write_fill": "pub fn move_zeroes(nums: &mut Vec<i32>) {\n    // toliko brojeva je do sada sačuvano, i tu ide sledeći\n    let mut write = 0;\n    for read in 0..nums.len() {\n        let x = nums[read];\n        // Upis bez pitanja: mesto write je već pročitano.\n        nums[write] = x;\n        // true je 1, false je 0; posle nule isto mesto čeka sledeći broj\n        write += usize::from(x != 0);\n    }\n    // od write nadalje su ostale stare vrednosti, ne nule\n    nums[write..].fill(0);\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 10,
    "remove_push": 68.1,
    "extra_copy": 64.8,
    "write_fill": 13,
    "swap": 12.5,
    "write_if": 46.1,
    "swap_if": 41.6
   },
   {
    "n": 30,
    "remove_push": 207.1,
    "extra_copy": 129.8,
    "write_fill": 27.6,
    "swap": 30.2,
    "write_if": 117.6,
    "swap_if": 117
   },
   {
    "n": 100,
    "remove_push": 964.6,
    "extra_copy": 361.6,
    "write_fill": 87.4,
    "swap": 108.9,
    "write_if": 362.6,
    "swap_if": 368.6
   },
   {
    "n": 300,
    "remove_push": 5182.6,
    "extra_copy": 1069.2,
    "write_fill": 257.3,
    "swap": 323,
    "write_if": 1065.7,
    "swap_if": 1088.9
   },
   {
    "n": 1000,
    "remove_push": 43612.7,
    "extra_copy": 3386.2,
    "write_fill": 845.7,
    "swap": 1088.9,
    "write_if": 3525.4,
    "swap_if": 3609.8
   },
   {
    "n": 3000,
    "remove_push": 350303.6,
    "extra_copy": 10004.8,
    "write_fill": 2541.7,
    "swap": 3224.2,
    "write_if": 10543.4,
    "swap_if": 10827.7
   },
   {
    "n": 10000,
    "remove_push": 4105077.2,
    "extra_copy": 34170.5,
    "write_fill": 8562.4,
    "swap": 10877.9,
    "write_if": 35216.9,
    "swap_if": 36051.5
   }
  ],
  "few": [
   {
    "n": 10,
    "remove_push": 12.9,
    "extra_copy": 32.6,
    "write_fill": 11.1,
    "swap": 12.3,
    "write_if": 14.9,
    "swap_if": 15.7
   },
   {
    "n": 30,
    "remove_push": 36.1,
    "extra_copy": 62,
    "write_fill": 27.8,
    "swap": 31.4,
    "write_if": 43.2,
    "swap_if": 47.5
   },
   {
    "n": 100,
    "remove_push": 105.6,
    "extra_copy": 151.6,
    "write_fill": 91,
    "swap": 113.8,
    "write_if": 123.6,
    "swap_if": 132.6
   },
   {
    "n": 300,
    "remove_push": 334.2,
    "extra_copy": 430,
    "write_fill": 258.9,
    "swap": 337.6,
    "write_if": 346.8,
    "swap_if": 374.4
   },
   {
    "n": 1000,
    "remove_push": 1472.2,
    "extra_copy": 1253.6,
    "write_fill": 827.4,
    "swap": 1093.1,
    "write_if": 1119.8,
    "swap_if": 1198.1
   },
   {
    "n": 3000,
    "remove_push": 7413.4,
    "extra_copy": 3597.1,
    "write_fill": 2447.1,
    "swap": 3229.3,
    "write_if": 3338.5,
    "swap_if": 3544
   },
   {
    "n": 10000,
    "remove_push": 63409.3,
    "extra_copy": 12600.5,
    "write_fill": 8117.6,
    "swap": 10747.7,
    "write_if": 11101.1,
    "swap_if": 11719.6
   }
  ],
  "many": [
   {
    "n": 10,
    "remove_push": 64.7,
    "extra_copy": 30.4,
    "write_fill": 12.1,
    "swap": 12.3,
    "write_if": 12.2,
    "swap_if": 9.5
   },
   {
    "n": 30,
    "remove_push": 271.6,
    "extra_copy": 46.5,
    "write_fill": 26.3,
    "swap": 30,
    "write_if": 30.2,
    "swap_if": 27.9
   },
   {
    "n": 100,
    "remove_push": 1436.4,
    "extra_copy": 102.2,
    "write_fill": 89.1,
    "swap": 117.2,
    "write_if": 76.1,
    "swap_if": 69
   },
   {
    "n": 300,
    "remove_push": 9980,
    "extra_copy": 297.4,
    "write_fill": 264.8,
    "swap": 322.4,
    "write_if": 209.3,
    "swap_if": 188.8
   },
   {
    "n": 1000,
    "remove_push": 103759.9,
    "extra_copy": 820.2,
    "write_fill": 878.3,
    "swap": 1068.6,
    "write_if": 675.9,
    "swap_if": 608.8
   },
   {
    "n": 3000,
    "remove_push": 891042.4,
    "extra_copy": 2343.2,
    "write_fill": 2626.2,
    "swap": 3213.6,
    "write_if": 1992,
    "swap_if": 1797.5
   },
   {
    "n": 10000,
    "remove_push": 12062540.7,
    "extra_copy": 8678,
    "write_fill": 8948.3,
    "swap": 10686.6,
    "write_if": 6851.6,
    "swap_if": 6038.7
   }
  ],
  "front": [
   {
    "n": 10,
    "remove_push": 34.6,
    "extra_copy": 31.7,
    "write_fill": 11.6,
    "swap": 12.3,
    "write_if": 12.3,
    "swap_if": 11.2
   },
   {
    "n": 30,
    "remove_push": 133.6,
    "extra_copy": 48.9,
    "write_fill": 25.2,
    "swap": 30,
    "write_if": 29.2,
    "swap_if": 30.1
   },
   {
    "n": 100,
    "remove_push": 783.4,
    "extra_copy": 125.1,
    "write_fill": 85.2,
    "swap": 109.7,
    "write_if": 98.1,
    "swap_if": 101.4
   },
   {
    "n": 300,
    "remove_push": 5181.4,
    "extra_copy": 350,
    "write_fill": 274.5,
    "swap": 326.5,
    "write_if": 263.5,
    "swap_if": 261
   },
   {
    "n": 1000,
    "remove_push": 53026.8,
    "extra_copy": 980.2,
    "write_fill": 840.7,
    "swap": 1068.5,
    "write_if": 846.8,
    "swap_if": 819.8
   },
   {
    "n": 3000,
    "remove_push": 451278.6,
    "extra_copy": 2797.6,
    "write_fill": 2519.4,
    "swap": 3204.2,
    "write_if": 2512.9,
    "swap_if": 2471.9
   },
   {
    "n": 10000,
    "remove_push": 6119700.8,
    "extra_copy": 10200.5,
    "write_fill": 8520.5,
    "swap": 10985.2,
    "write_if": 8446.3,
    "swap_if": 8004.5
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
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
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
     "Stable partition",
     "stabilna-podela.html"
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
     "extend",
     "extend.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
