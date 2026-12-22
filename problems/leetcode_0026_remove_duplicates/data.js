// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "jump_search": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    let n = nums.len();\n    let mut read = 0;\n    let mut write = 0;\n\n    while read < n {\n        // read uvek stoji na početku nove grupe.\n        let value = nums[read];\n        nums[write] = value;\n        write += 1;\n\n        // Skači 1, 2, 4, 8... mesta dok se još vidi ista vrednost.\n        let mut step = 1;\n        while read + step < n && nums[read + step] == value {\n            step *= 2;\n        }\n\n        // Poslednji uspešan skok je bio step / 2, a ovaj je preskočio\n        // granicu ili izašao iz niza. Granica je između ta dva mesta.\n        let from = read + step / 2;\n        let to = n.min(read + step);\n        read = from + nums[from..to].partition_point(|&x| x == value);\n    }\n\n    write as i32\n}\n",
  "ordered_set": "use std::collections::BTreeSet;\n\npub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    // Skup svaku vrednost čuva jednom, a čita se od najmanje ka najvećoj.\n    let distinct: BTreeSet<i32> = nums.iter().copied().collect();\n\n    // Vrati različite vrednosti na početak istog niza.\n    for (slot, &value) in nums.iter_mut().zip(&distinct) {\n        *slot = value;\n    }\n\n    distinct.len() as i32\n}\n",
  "read_write": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    // Prvi broj nema prethodnika, pa sigurno ostaje na svom mestu.\n    // Zadatak garantuje da niz nije prazan.\n    let mut write = 1;\n    let mut previous = nums[0];\n\n    for read in 1..nums.len() {\n        let value = nums[read];\n\n        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,\n        // pa se ništa ne gubi.\n        nums[write] = value;\n\n        // Upis važi samo ako je vrednost nova: true je 1, false je 0.\n        // Ako mesto ne napreduje, sledeći upis ide preko ovog.\n        write += usize::from(value != previous);\n        previous = value;\n    }\n\n    write as i32\n}\n",
  "shift_left": "pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {\n    let mut i = 1;\n\n    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.\n    while i < nums.len() {\n        if nums[i] == nums[i - 1] {\n            // Sve iza mesta i prelazi za jedno mesto ulevo.\n            nums.remove(i);\n            // Mesto i se ne menja: na njemu je sada novi broj,\n            // i njega tek treba proveriti.\n        } else {\n            i += 1;\n        }\n    }\n\n    nums.len() as i32\n}\n"
 },
 "bench": {
  "bounded": [
   {
    "n": 10,
    "shift_left": 11.8,
    "ordered_set": 126.4,
    "jump_search": 38.3,
    "read_write": 11
   },
   {
    "n": 30,
    "shift_left": 53.5,
    "ordered_set": 380.3,
    "jump_search": 125.3,
    "read_write": 28.4
   },
   {
    "n": 100,
    "shift_left": 413.1,
    "ordered_set": 1000,
    "jump_search": 452,
    "read_write": 89.4
   },
   {
    "n": 300,
    "shift_left": 3794.4,
    "ordered_set": 2878.1,
    "jump_search": 1539.3,
    "read_write": 251.5
   },
   {
    "n": 1000,
    "shift_left": 45053.1,
    "ordered_set": 4565.1,
    "jump_search": 2605.8,
    "read_write": 823.2
   },
   {
    "n": 3000,
    "shift_left": 429740,
    "ordered_set": 7486.6,
    "jump_search": 3694.3,
    "read_write": 2478.1
   },
   {
    "n": 10000,
    "shift_left": 5200415.2,
    "ordered_set": 19107.3,
    "jump_search": 4664.1,
    "read_write": 8267.1
   },
   {
    "n": 30000,
    "shift_left": 53270197,
    "ordered_set": 69020.7,
    "jump_search": 8166.1,
    "read_write": 25012.7
   }
  ],
  "few": [
   {
    "n": 10,
    "shift_left": 47.6,
    "ordered_set": 122.1,
    "jump_search": 43.6,
    "read_write": 11
   },
   {
    "n": 30,
    "shift_left": 180.7,
    "ordered_set": 191.7,
    "jump_search": 64.6,
    "read_write": 27.4
   },
   {
    "n": 100,
    "shift_left": 1023.7,
    "ordered_set": 297.8,
    "jump_search": 88.5,
    "read_write": 89.5
   },
   {
    "n": 300,
    "shift_left": 5794.1,
    "ordered_set": 646.6,
    "jump_search": 125.4,
    "read_write": 251.4
   },
   {
    "n": 1000,
    "shift_left": 54074.8,
    "ordered_set": 1445,
    "jump_search": 213.9,
    "read_write": 820
   },
   {
    "n": 3000,
    "shift_left": 456085.8,
    "ordered_set": 3896.7,
    "jump_search": 355.9,
    "read_write": 2473.8
   },
   {
    "n": 10000,
    "shift_left": 5309760.4,
    "ordered_set": 13938.7,
    "jump_search": 541,
    "read_write": 8300
   },
   {
    "n": 30000,
    "shift_left": 53647461,
    "ordered_set": 63683.2,
    "jump_search": 924.3,
    "read_write": 24947.7
   }
  ],
  "pairs": [
   {
    "n": 10,
    "shift_left": 51.3,
    "ordered_set": 137.5,
    "jump_search": 53.5,
    "read_write": 11
   },
   {
    "n": 30,
    "shift_left": 184.6,
    "ordered_set": 366.5,
    "jump_search": 162.5,
    "read_write": 27.7
   },
   {
    "n": 100,
    "shift_left": 830.8,
    "ordered_set": 910.7,
    "jump_search": 526.9,
    "read_write": 89.2
   },
   {
    "n": 300,
    "shift_left": 4012.1,
    "ordered_set": 2892.2,
    "jump_search": 1564.8,
    "read_write": 251.7
   },
   {
    "n": 1000,
    "shift_left": 31111,
    "ordered_set": 9065.2,
    "jump_search": 5196.9,
    "read_write": 820.4
   },
   {
    "n": 3000,
    "shift_left": 241120.6,
    "ordered_set": 27103,
    "jump_search": 15710.1,
    "read_write": 2481.4
   },
   {
    "n": 10000,
    "shift_left": 2682165.9,
    "ordered_set": 89183,
    "jump_search": 52097.3,
    "read_write": 8299.5
   },
   {
    "n": 30000,
    "shift_left": 26654979,
    "ordered_set": 290218.3,
    "jump_search": 157150.7,
    "read_write": 24906.3
   }
  ],
  "distinct": [
   {
    "n": 10,
    "shift_left": 10,
    "ordered_set": 125.6,
    "jump_search": 37.6,
    "read_write": 11
   },
   {
    "n": 30,
    "shift_left": 25.9,
    "ordered_set": 354.3,
    "jump_search": 123.3,
    "read_write": 28.5
   },
   {
    "n": 100,
    "shift_left": 90.1,
    "ordered_set": 1003.3,
    "jump_search": 405.5,
    "read_write": 93.7
   },
   {
    "n": 300,
    "shift_left": 250.8,
    "ordered_set": 3573.4,
    "jump_search": 1205,
    "read_write": 265.8
   },
   {
    "n": 1000,
    "shift_left": 815.7,
    "ordered_set": 11305.5,
    "jump_search": 3985.6,
    "read_write": 865.2
   },
   {
    "n": 3000,
    "shift_left": 2429.5,
    "ordered_set": 33310.6,
    "jump_search": 11964.4,
    "read_write": 2606.9
   },
   {
    "n": 10000,
    "shift_left": 8093.1,
    "ordered_set": 111286.7,
    "jump_search": 39667.9,
    "read_write": 8593.3
   },
   {
    "n": 30000,
    "shift_left": 24305.3,
    "ordered_set": 352471.8,
    "jump_search": 119228.8,
    "read_write": 25868.7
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
     "dedup",
     "dedup.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
