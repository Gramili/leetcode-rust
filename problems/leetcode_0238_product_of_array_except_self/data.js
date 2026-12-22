// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svako mesto ceo niz, uz preskakanje tog jednog broja.\npub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    let mut answer = Vec::with_capacity(nums.len());\n    for skip in 0..nums.len() {\n        let mut product = 1_i32;\n        for (i, &x) in nums.iter().enumerate() {\n            if i != skip {\n                // sme da se prelije: kad odgovor staje, ostatak je tačan\n                product = product.wrapping_mul(x);\n            }\n        }\n        answer.push(product);\n    }\n    answer\n}\n",
  "in_place": "/// Jedini niz je onaj koji se i vraća; desni proizvod je jedan broj.\npub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    let mut answer = Vec::with_capacity(nums.len());\n    let mut left = 1_i32;\n    for &x in &nums {\n        // prvo upis, pa množenje: x ne sme u sopstveni odgovor\n        answer.push(left);\n        left = left.wrapping_mul(x);\n    }\n    let mut right = 1_i32;\n    for (slot, &x) in answer.iter_mut().zip(&nums).rev() {\n        // ovde već čeka levi deo, i posle ovoga je mesto gotovo\n        *slot = slot.wrapping_mul(right);\n        right = right.wrapping_mul(x);\n    }\n    answer\n}\n",
  "two_arrays": "/// Susedna mesta dele skoro sve činioce, pa se proizvod samo produžava.\npub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    let n = nums.len();\n    // levo od prvog i desno od poslednjeg nema ničega: prazan proizvod, 1\n    let mut left = vec![1_i32; n];\n    let mut right = vec![1_i32; n];\n    for i in 1..n {\n        left[i] = left[i - 1].wrapping_mul(nums[i - 1]);\n    }\n    for i in (1..n).rev() {\n        right[i - 1] = right[i].wrapping_mul(nums[i]);\n    }\n    // sam broj nije ni u jednom od dva proizvoda\n    let both = left.iter().zip(&right);\n    both.map(|(l, r)| l.wrapping_mul(*r)).collect()\n}\n"
 },
 "bench": {
  "plain": [
   {
    "n": 10,
    "brute_force": 143.2,
    "two_arrays": 91.1,
    "in_place": 55.7,
    "division": 169.9,
    "one_loop": 55.6
   },
   {
    "n": 100,
    "brute_force": 7995.2,
    "two_arrays": 306.5,
    "in_place": 269.3,
    "division": 1450.8,
    "one_loop": 215.9
   },
   {
    "n": 1000,
    "brute_force": 929385.4,
    "two_arrays": 2577.2,
    "in_place": 2310.3,
    "division": 14018.1,
    "one_loop": 1805.3
   },
   {
    "n": 10000,
    "brute_force": 94412865.8,
    "two_arrays": 27986.6,
    "in_place": 22583.6,
    "division": 138746.9,
    "one_loop": 17288.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "two_arrays": 687944.8,
    "in_place": 382772.5,
    "division": 1545092.5,
    "one_loop": 329229.5
   }
  ],
  "zero": [
   {
    "n": 10,
    "brute_force": 141.1,
    "two_arrays": 90.2,
    "in_place": 55,
    "division": 74.1,
    "one_loop": 54.3
   },
   {
    "n": 100,
    "brute_force": 7969.4,
    "two_arrays": 297.3,
    "in_place": 265,
    "division": 262.5,
    "one_loop": 214.6
   },
   {
    "n": 1000,
    "brute_force": 929395.9,
    "two_arrays": 2632.5,
    "in_place": 2295.1,
    "division": 2169.6,
    "one_loop": 1831.6
   },
   {
    "n": 10000,
    "brute_force": 94502873.9,
    "two_arrays": 24956.8,
    "in_place": 22759.7,
    "division": 20195.2,
    "one_loop": 17433.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "two_arrays": 682134.4,
    "in_place": 378198.4,
    "division": 356266.1,
    "one_loop": 328594.2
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Prefix products",
     "prefiksni-proizvodi.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
