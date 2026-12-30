// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "adjacent_pairs": "pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {\n    // Za svaki broj: njegovo mesto u nums, od 1, i da li ga neki niz već\n    // drži odmah iza njegovog prethodnika.\n    let mut spots = vec![(0, false); nums.len() + 1];\n    for (place, &x) in (1..).zip(&nums) {\n        spots[x as usize].0 = place;\n    }\n    // koliko brojeva još niko ne drži\n    let mut missing = nums.len();\n    for seq in &sequences {\n        // Mesto 0 je zamišljen početak, isti za nums i za svaki niz. Zato\n        // je i prvi broj iz nums nečiji sused, i nema posebnog slučaja.\n        let mut before = 0;\n        for &x in seq {\n            let (here, held) = &mut spots[x as usize];\n            // korak ulevo: ovaj niz i nums se ne slažu\n            if *here <= before {\n                return false;\n            }\n            // isti par ume da se ponovi, a sme da se računa samo jednom\n            if *here == before + 1 && !*held {\n                *held = true;\n                missing -= 1;\n            }\n            before = *here;\n        }\n    }\n    missing == 0\n}\n",
  "kahn": "pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {\n    let n = nums.len();\n    // Strelica ide od svakog člana niza ka sledećem u istom nizu.\n    let mut start = vec![0_u32; n + 2];\n    let mut waiting = vec![0_u32; n + 1];\n    let mut arrows = 0;\n    for pair in sequences.iter().flat_map(|seq| seq.windows(2)) {\n        start[pair[0] as usize] += 1;\n        waiting[pair[1] as usize] += 1;\n        arrows += 1;\n    }\n    // Svi naslednici su u jednom nizu: posle sabiranja je start[x] kraj\n    // dela za broj x, a svaki upis ga pomeri za jedno mesto ka početku.\n    let mut end = 0;\n    for slot in &mut start {\n        end += *slot;\n        *slot = end;\n    }\n    let mut later = vec![0; arrows];\n    for pair in sequences.iter().flat_map(|seq| seq.windows(2)) {\n        let slot = &mut start[pair[0] as usize];\n        *slot -= 1;\n        later[*slot as usize] = pair[1];\n    }\n\n    // Brojevi koji više nikoga ne čekaju.\n    let mut free: Vec<i32> = (1..=n as i32)\n        .filter(|&x| waiting[x as usize] == 0)\n        .collect();\n    for &x in &nums {\n        // Dva slobodna su dva moguća redosleda, a nijedan znači krug.\n        if free != [x] {\n            return false;\n        }\n        free.clear();\n        let x = x as usize;\n        for &y in &later[start[x] as usize..start[x + 1] as usize] {\n            waiting[y as usize] -= 1;\n            if waiting[y as usize] == 0 {\n                free.push(y);\n            }\n        }\n    }\n    true\n}\n",
  "swap_neighbors": "pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {\n    /// Da li se svi iz `short` nalaze u `long`, i to istim redom.\n    fn in_order(short: &[i32], long: &[i32]) -> bool {\n        // `any` troši iterator, pa se sledeći traži od mesta gde se stalo\n        let mut rest = long.iter();\n        short.iter().all(|x| rest.any(|y| y == x))\n    }\n\n    // prvo: nums mora da poštuje svaki niz\n    let valid = sequences.iter().all(|seq| in_order(seq, &nums));\n    // drugo: svaki susedni par mora neki niz da drži u tom redu\n    let mut pairs = nums.windows(2);\n    valid && pairs.all(|pair| sequences.iter().any(|seq| in_order(pair, seq)))\n}\n"
 },
 "bench": {
  "whole": [
   {
    "n": 3,
    "swap_neighbors": 55.6,
    "kahn": 205.3,
    "adjacent_pairs": 84.8,
    "next_only": 81.4
   },
   {
    "n": 10,
    "swap_neighbors": 108.9,
    "kahn": 282,
    "adjacent_pairs": 107,
    "next_only": 98.9
   },
   {
    "n": 100,
    "swap_neighbors": 4710.2,
    "kahn": 1285.5,
    "adjacent_pairs": 436.2,
    "next_only": 370.4
   },
   {
    "n": 1000,
    "swap_neighbors": 351297.4,
    "kahn": 10562.7,
    "adjacent_pairs": 3061.1,
    "next_only": 2864
   },
   {
    "n": 10000,
    "swap_neighbors": null,
    "kahn": 163169.7,
    "adjacent_pairs": 54431.8,
    "next_only": 39451.8
   }
  ],
  "pairs": [
   {
    "n": 3,
    "swap_neighbors": 79.7,
    "kahn": 220.7,
    "adjacent_pairs": 107.2,
    "next_only": 95.7
   },
   {
    "n": 10,
    "swap_neighbors": 471.4,
    "kahn": 409.7,
    "adjacent_pairs": 244.9,
    "next_only": 215.5
   },
   {
    "n": 100,
    "swap_neighbors": 17703.2,
    "kahn": 2823.6,
    "adjacent_pairs": 1983,
    "next_only": 1739.9
   },
   {
    "n": 1000,
    "swap_neighbors": 1408053.5,
    "kahn": 33496.9,
    "adjacent_pairs": 25931.5,
    "next_only": 24285.2
   },
   {
    "n": 10000,
    "swap_neighbors": null,
    "kahn": 388551.8,
    "adjacent_pairs": 278771.8,
    "next_only": 253539.5
   }
  ],
  "parts": [
   {
    "n": 3,
    "swap_neighbors": 103.2,
    "kahn": 257,
    "adjacent_pairs": 130.5,
    "next_only": 118.5
   },
   {
    "n": 10,
    "swap_neighbors": 357.6,
    "kahn": 816.5,
    "adjacent_pairs": 372.7,
    "next_only": 342.8
   },
   {
    "n": 100,
    "swap_neighbors": 15977.5,
    "kahn": 7893.7,
    "adjacent_pairs": 3742.4,
    "next_only": 3218
   },
   {
    "n": 1000,
    "swap_neighbors": 1189399.9,
    "kahn": 79747,
    "adjacent_pairs": 43981,
    "next_only": 38908.2
   },
   {
    "n": 10000,
    "swap_neighbors": null,
    "kahn": 1657217.5,
    "adjacent_pairs": 482440,
    "next_only": 416818.6
   }
  ],
  "gap": [
   {
    "n": 3,
    "swap_neighbors": 106.1,
    "kahn": 245.3,
    "adjacent_pairs": 127.7,
    "next_only": 117.4
   },
   {
    "n": 10,
    "swap_neighbors": 418.5,
    "kahn": 664.9,
    "adjacent_pairs": 373,
    "next_only": 340.8
   },
   {
    "n": 100,
    "swap_neighbors": 13757.7,
    "kahn": 6958.3,
    "adjacent_pairs": 3888.9,
    "next_only": 3252.9
   },
   {
    "n": 1000,
    "swap_neighbors": 747946,
    "kahn": 68091.1,
    "adjacent_pairs": 44143.9,
    "next_only": 38988.5
   },
   {
    "n": 10000,
    "swap_neighbors": null,
    "kahn": 1492766.8,
    "adjacent_pairs": 485216,
    "next_only": 416705.1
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
     "Graph",
     "graf.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ],
    [
     "Topological sort",
     "topolosko-sortiranje.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Kahn's algorithm",
     "kanov-algoritam.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Graph",
     "graf.html"
    ],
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "flat_map",
     "flat-map.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
