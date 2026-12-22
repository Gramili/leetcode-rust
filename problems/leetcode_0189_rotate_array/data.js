// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "block_swap": "/// Vreme O(n), dodatna memorija O(1).\npub fn rotate(nums: &mut Vec<i32>, k: i32) {\n    let mut right = k as usize % nums.len();\n    let mut left = nums.len() - right;\n    // deo koji još nije sređen: left brojeva, pa iza njih right\n    let mut open = nums.as_mut_slice();\n    while left > 0 && right > 0 {\n        let block = left.min(right);\n        let (a, b) = open.split_at_mut(left);\n        // prvih block mesta dobija konačan sadržaj\n        a[..block].swap_with_slice(&mut b[..block]);\n        open = &mut open[block..];\n        // ostaje isti zadatak: od dužeg dela se oduzme kraći\n        if left > right {\n            left -= block;\n        } else {\n            right -= block;\n        }\n    }\n}\n",
  "cycles": "use std::mem::swap;\n\n/// Vreme O(n), dodatna memorija O(1).\npub fn rotate(nums: &mut Vec<i32>, k: i32) {\n    let n = nums.len();\n    let k = k as usize % n;\n    let (mut start, mut placed) = (0, 0);\n    // krugova ima koliko je NZD(n, k); brojanje ga čini nepotrebnim\n    while placed < n {\n        let mut hand = nums[start];\n        let mut at = start;\n        loop {\n            at += k;\n            // preko kraja se ide ponovo od početka\n            if at >= n {\n                at -= n;\n            }\n            // broj iz ruke seda, a onaj koji je tu stajao ide u ruku\n            swap(&mut hand, &mut nums[at]);\n            placed += 1;\n            if at == start {\n                break;\n            }\n        }\n        start += 1;\n    }\n}\n",
  "library": "/// Vreme O(n), dodatna memorija O(1).\npub fn rotate(nums: &mut Vec<i32>, k: i32) {\n    // veći pomeraj od dužine metoda odbija, pa ide samo ostatak\n    let k = k as usize % nums.len();\n    nums.rotate_right(k);\n}\n",
  "tail_aside": "/// Vreme O(n), dodatna memorija O(k).\npub fn rotate(nums: &mut Vec<i32>, k: i32) {\n    let n = nums.len();\n    // pun krug od n mesta ne menja ništa\n    let k = k as usize % n;\n    // samo ovih k brojeva bi pomeranje pregazilo\n    let tail = nums[n - k..].to_vec();\n    nums.copy_within(..n - k, k);\n    nums[..k].copy_from_slice(&tail);\n}\n",
  "three_reversals": "/// Vreme O(n), dodatna memorija O(1).\npub fn rotate(nums: &mut Vec<i32>, k: i32) {\n    let k = k as usize % nums.len();\n    // rep dođe na početak, ali naopako; isto važi i za ostatak\n    nums.reverse();\n    let (tail, rest) = nums.split_at_mut(k);\n    tail.reverse();\n    rest.reverse();\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "tail_aside": 52.6,
    "cycles": 37.7,
    "three_reversals": 27.9,
    "block_swap": 40.4,
    "library": 32.3
   },
   {
    "n": 30,
    "tail_aside": 56.3,
    "cycles": 85.6,
    "three_reversals": 40.7,
    "block_swap": 64.2,
    "library": 35.8
   },
   {
    "n": 100,
    "tail_aside": 72.5,
    "cycles": 247.7,
    "three_reversals": 56.9,
    "block_swap": 113.6,
    "library": 48.2
   },
   {
    "n": 300,
    "tail_aside": 133.6,
    "cycles": 619.5,
    "three_reversals": 121.5,
    "block_swap": 206.2,
    "library": 148
   },
   {
    "n": 1000,
    "tail_aside": 713.3,
    "cycles": 1858.9,
    "three_reversals": 340.9,
    "block_swap": 486.6,
    "library": 427.8
   },
   {
    "n": 3000,
    "tail_aside": 2681.8,
    "cycles": 5425.9,
    "three_reversals": 908.4,
    "block_swap": 1152.4,
    "library": 1074.4
   },
   {
    "n": 10000,
    "tail_aside": 9810.4,
    "cycles": 17870.4,
    "three_reversals": 3247,
    "block_swap": 3428.2,
    "library": 3360.5
   },
   {
    "n": 30000,
    "tail_aside": 32281.4,
    "cycles": 62092.1,
    "three_reversals": 10888.8,
    "block_swap": 10762.2,
    "library": 10491.7
   },
   {
    "n": 100000,
    "tail_aside": 104901.7,
    "cycles": 224539.2,
    "three_reversals": 39460.4,
    "block_swap": 37861.8,
    "library": 43637.3
   }
  ],
  "small": [
   {
    "n": 10,
    "tail_aside": 51.3,
    "cycles": 32.8,
    "three_reversals": 25.2,
    "block_swap": 42.6,
    "library": 26.7
   },
   {
    "n": 30,
    "tail_aside": 57.1,
    "cycles": 61.6,
    "three_reversals": 33.2,
    "block_swap": 82.6,
    "library": 27.9
   },
   {
    "n": 100,
    "tail_aside": 70,
    "cycles": 142,
    "three_reversals": 42.4,
    "block_swap": 246,
    "library": 39.4
   },
   {
    "n": 300,
    "tail_aside": 113,
    "cycles": 342.2,
    "three_reversals": 107.2,
    "block_swap": 697.8,
    "library": 82.4
   },
   {
    "n": 1000,
    "tail_aside": 235.8,
    "cycles": 1024.1,
    "three_reversals": 314.3,
    "block_swap": 2253.8,
    "library": 213.6
   },
   {
    "n": 3000,
    "tail_aside": 601,
    "cycles": 2979.3,
    "three_reversals": 891.4,
    "block_swap": 6665.3,
    "library": 588.4
   },
   {
    "n": 10000,
    "tail_aside": 1903.8,
    "cycles": 9796.1,
    "three_reversals": 3070,
    "block_swap": 22527,
    "library": 1865.3
   },
   {
    "n": 30000,
    "tail_aside": 6852.9,
    "cycles": 29086,
    "three_reversals": 11086.8,
    "block_swap": 67749.8,
    "library": 6651.6
   },
   {
    "n": 100000,
    "tail_aside": 23144.5,
    "cycles": 99742.8,
    "three_reversals": 39965.4,
    "block_swap": 233387.8,
    "library": 23057
   }
  ],
  "half": [
   {
    "n": 10,
    "tail_aside": 44.6,
    "cycles": 32.2,
    "three_reversals": 24.1,
    "block_swap": 28.1,
    "library": 21.2
   },
   {
    "n": 30,
    "tail_aside": 50.8,
    "cycles": 67.4,
    "three_reversals": 37,
    "block_swap": 48.9,
    "library": 30.6
   },
   {
    "n": 100,
    "tail_aside": 81,
    "cycles": 192.4,
    "three_reversals": 50.7,
    "block_swap": 94.1,
    "library": 46.6
   },
   {
    "n": 300,
    "tail_aside": 134.5,
    "cycles": 540.6,
    "three_reversals": 115.7,
    "block_swap": 190.1,
    "library": 168.4
   },
   {
    "n": 1000,
    "tail_aside": 354.8,
    "cycles": 1680.6,
    "three_reversals": 310.2,
    "block_swap": 458,
    "library": 393.2
   },
   {
    "n": 3000,
    "tail_aside": 881.1,
    "cycles": 4924.3,
    "three_reversals": 879.8,
    "block_swap": 1088.4,
    "library": 1021.5
   },
   {
    "n": 10000,
    "tail_aside": 3192.6,
    "cycles": 16558.2,
    "three_reversals": 2821.2,
    "block_swap": 3231.7,
    "library": 3005.9
   },
   {
    "n": 30000,
    "tail_aside": 12506.2,
    "cycles": 60383.1,
    "three_reversals": 10927.4,
    "block_swap": 10788.3,
    "library": 10223
   },
   {
    "n": 100000,
    "tail_aside": 105963.4,
    "cycles": 223121.6,
    "three_reversals": 38930.6,
    "block_swap": 37574.1,
    "library": 36326.3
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
     "Cycle and stride",
     "ciklus-i-korak.html"
    ],
    [
     "Cyclic sort",
     "ciklicna-zamena.html"
    ],
    [
     "Greatest common divisor",
     "najveci-zajednicki-delilac.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "rotate_left and rotate_right",
     "rotate-left-i-rotate-right.html"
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
