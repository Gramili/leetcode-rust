// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_trie": "pub fn find_maximum_xor(nums: Vec<i32>) -> i32 {\n    // Brojevi su nenegativni, pa je najviši mogući bit 30.\n    const TOP: i32 = 30;\n    // Svi čvorovi su u jednom nizu, a veza je redni broj čvora. Nula\n    // znači „nema ga“: na mestu 0 je koren, a on nije ničije dete.\n    let mut nodes = vec![[0_u32; 2]];\n    for &x in &nums {\n        let mut at = 0;\n        for bit in (0..=TOP).rev() {\n            let side = (x >> bit & 1) as usize;\n            if nodes[at][side] == 0 {\n                // nov čvor ide na kraj, pa mu je broj sadašnja dužina\n                nodes[at][side] = nodes.len() as u32;\n                nodes.push([0; 2]);\n            }\n            at = nodes[at][side] as usize;\n        }\n    }\n\n    let mut best = 0;\n    for &x in &nums {\n        let (mut at, mut value) = (0, 0);\n        for bit in (0..=TOP).rev() {\n            let side = (x >> bit & 1) as usize;\n            let opposite = nodes[at][1 - side];\n            if opposite != 0 {\n                // neki broj se ovde razlikuje: bit odgovora je 1\n                value |= 1 << bit;\n                at = opposite as usize;\n            } else {\n                // Grana sa istim bitom sigurno postoji: svaki čvor\n                // iznad dna ima bar jedno dete.\n                at = nodes[at][side] as usize;\n            }\n        }\n        best = best.max(value);\n    }\n    best\n}\n",
  "brute_force": "/// Ceo račun za jedan par je jedna naredba, ali parova je n²/2.\npub fn find_maximum_xor(nums: Vec<i32>) -> i32 {\n    // broj sa samim sobom daje 0, pa je to i odgovor za jedan broj\n    let mut best = 0;\n    for (i, &a) in nums.iter().enumerate() {\n        // redosled u paru nije važan, pa se gleda samo ono desno\n        for &b in &nums[i + 1..] {\n            best = best.max(a ^ b);\n        }\n    }\n    best\n}\n",
  "prefix_set": "use std::collections::HashSet;\n\npub fn find_maximum_xor(nums: Vec<i32>) -> i32 {\n    // Sva mesta na kojima se neki broj razlikuje od prvog. Iznad\n    // najvišeg su svi isti, pa je tu XOR svakog para nula.\n    let differ = nums.iter().fold(0, |all, x| all | (x ^ nums[0]));\n    let mut answer = 0;\n    let mut seen = HashSet::new();\n    for bit in (0..i32::BITS - differ.leading_zeros()).rev() {\n        // Odgovor je do sada tačan u svim višim bitovima. Proba: isti\n        // ti bitovi, a na ovom mestu 1.\n        let wanted = answer << 1 | 1;\n        seen.clear();\n        let possible = nums.iter().any(|x| {\n            // Od broja ostaju samo bitovi do ovog mesta.\n            let start = x >> bit;\n            seen.insert(start);\n            // a ^ b = wanted isto je što i b = a ^ wanted\n            seen.contains(&(start ^ wanted))\n        });\n        // Para nema: na ovom mestu je 0, a viši bitovi ostaju.\n        answer = answer << 1 | i32::from(possible);\n    }\n    answer\n}\n",
  "sorted_halves": "pub fn find_maximum_xor(mut nums: Vec<i32>) -> i32 {\n    /// Isečak čiji se brojevi slažu u svim bitovima iznad `bit`: prvo\n    /// idu oni koji na tom mestu imaju 0, pa oni koji imaju 1.\n    fn halves(part: &[i32], bit: u32) -> (&[i32], &[i32]) {\n        part.split_at(part.partition_point(|x| x >> bit & 1 == 0))\n    }\n\n    nums.sort_unstable();\n    // Najmanji i najveći se razlikuju na najvišem mestu na kom se\n    // uopšte neka dva razlikuju. Iznad njega je XOR svakog para nula.\n    let differ = nums[0] ^ nums[nums.len() - 1];\n    if differ == 0 {\n        return 0;\n    }\n    let top = differ.ilog2();\n    let mut answer = 1 << top;\n    // Parovi isečaka: svaki broj iz prvog sa svakim iz drugog daje\n    // XOR koji u višim bitovima ima baš `answer`.\n    let mut pairs = vec![halves(&nums, top)];\n    let mut better = Vec::new();\n    for bit in (0..top).rev() {\n        for &(a, b) in &pairs {\n            let (a0, a1) = halves(a, bit);\n            let (b0, b1) = halves(b, bit);\n            // jedinicu daju samo suprotne polovine\n            if !a0.is_empty() && !b1.is_empty() {\n                better.push((a0, b1));\n            }\n            if !a1.is_empty() && !b0.is_empty() {\n                better.push((a1, b0));\n            }\n        }\n        // Ako jedinicu ne daje niko, ostaju isti parovi. Ako je daje\n        // bar jedan, svi ostali parovi otpadaju zauvek.\n        if !better.is_empty() {\n            answer |= 1 << bit;\n            std::mem::swap(&mut pairs, &mut better);\n            better.clear();\n        }\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 72.5,
    "bit_trie": 3509.7,
    "prefix_set": 8763.1,
    "sorted_halves": 825.2,
    "fast_hash": 3942.6,
    "sort_only": 106.4
   },
   {
    "n": 100,
    "brute_force": 2116.1,
    "bit_trie": 33617.3,
    "prefix_set": 67681.7,
    "sorted_halves": 4171.2,
    "fast_hash": 30945.6,
    "sort_only": 1005.7
   },
   {
    "n": 1000,
    "brute_force": 141346.2,
    "bit_trie": 314421.1,
    "prefix_set": 464166,
    "sorted_halves": 36450.2,
    "fast_hash": 201947.3,
    "sort_only": 13268.3
   },
   {
    "n": 10000,
    "brute_force": 13123996.8,
    "bit_trie": 3391870.4,
    "prefix_set": 2755186.6,
    "sorted_halves": 386477.9,
    "fast_hash": 1243714.2,
    "sort_only": 166393.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "bit_trie": 44000354,
    "prefix_set": 9038623,
    "sorted_halves": 4202143.5,
    "fast_hash": 4360570.5,
    "sort_only": 1991658.7
   },
   {
    "n": 200000,
    "brute_force": null,
    "bit_trie": 114703905,
    "prefix_set": 9506396.5,
    "sorted_halves": 8686291,
    "fast_hash": 4363049.5,
    "sort_only": 4180073.5
   }
  ],
  "complement": [
   {
    "n": 10,
    "brute_force": 72.6,
    "bit_trie": 3011.3,
    "prefix_set": 4210.9,
    "sorted_halves": 2047.9,
    "fast_hash": 2034.7,
    "sort_only": 114.8
   },
   {
    "n": 100,
    "brute_force": 2102.6,
    "bit_trie": 24573.8,
    "prefix_set": 12100.2,
    "sorted_halves": 14827.3,
    "fast_hash": 7732.6,
    "sort_only": 1007.6
   },
   {
    "n": 1000,
    "brute_force": 141561.3,
    "bit_trie": 236588.3,
    "prefix_set": 34709.4,
    "sorted_halves": 134218.6,
    "fast_hash": 16113.4,
    "sort_only": 13307.4
   },
   {
    "n": 10000,
    "brute_force": 13135268.6,
    "bit_trie": 2770858.4,
    "prefix_set": 87658.1,
    "sorted_halves": 1236479,
    "fast_hash": 40390.9,
    "sort_only": 166152.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "bit_trie": 40097047,
    "prefix_set": 272132.5,
    "sorted_halves": 10635466,
    "fast_hash": 118047,
    "sort_only": 1990448.3
   },
   {
    "n": 200000,
    "brute_force": null,
    "bit_trie": 111949640,
    "prefix_set": 354380.4,
    "sorted_halves": 20624721,
    "fast_hash": 174286.4,
    "sort_only": 4177455
   }
  ],
  "small": [
   {
    "n": 10,
    "brute_force": 80.4,
    "bit_trie": 2499.4,
    "prefix_set": 2741.8,
    "sorted_halves": 537.1,
    "fast_hash": 1836.1,
    "sort_only": 114.3
   },
   {
    "n": 100,
    "brute_force": 2097.7,
    "bit_trie": 20609.7,
    "prefix_set": 6283.8,
    "sorted_halves": 3801.3,
    "fast_hash": 3070.8,
    "sort_only": 1006.5
   },
   {
    "n": 1000,
    "brute_force": 142210.8,
    "bit_trie": 177789,
    "prefix_set": 6454.2,
    "sorted_halves": 26201.1,
    "fast_hash": 3240.7,
    "sort_only": 13277.4
   },
   {
    "n": 10000,
    "brute_force": 13134347,
    "bit_trie": 1642921.2,
    "prefix_set": 8158.3,
    "sorted_halves": 178475.2,
    "fast_hash": 4767.2,
    "sort_only": 159846.8
   },
   {
    "n": 100000,
    "brute_force": null,
    "bit_trie": 16290095,
    "prefix_set": 26542.8,
    "sorted_halves": 1230459.2,
    "fast_hash": 23371.2,
    "sort_only": 1188821.6
   },
   {
    "n": 200000,
    "brute_force": null,
    "bit_trie": 32631243,
    "prefix_set": 45214.6,
    "sorted_halves": 2362963.3,
    "fast_hash": 41908,
    "sort_only": 2307884.7
   }
  ],
  "sparse": [
   {
    "n": 10,
    "brute_force": 72.8,
    "bit_trie": 3347.1,
    "prefix_set": 9514.1,
    "sorted_halves": 809.2,
    "fast_hash": 4247.6,
    "sort_only": 106.7
   },
   {
    "n": 100,
    "brute_force": 2102,
    "bit_trie": 25866.7,
    "prefix_set": 72026.7,
    "sorted_halves": 5665.5,
    "fast_hash": 30614.4,
    "sort_only": 1007.9
   },
   {
    "n": 1000,
    "brute_force": 141497,
    "bit_trie": 234054.5,
    "prefix_set": 563955.9,
    "sorted_halves": 50988.6,
    "fast_hash": 244992.5,
    "sort_only": 13303.6
   },
   {
    "n": 10000,
    "brute_force": 13142392.2,
    "bit_trie": 2416920,
    "prefix_set": 5072266.6,
    "sorted_halves": 500164.7,
    "fast_hash": 2099521.2,
    "sort_only": 166232
   },
   {
    "n": 100000,
    "brute_force": null,
    "bit_trie": 25924574,
    "prefix_set": 46877813,
    "sorted_halves": 3406865,
    "fast_hash": 17672675,
    "sort_only": 1988725.7
   },
   {
    "n": 200000,
    "brute_force": null,
    "bit_trie": 51002296,
    "prefix_set": 91929715,
    "sorted_halves": 5784808,
    "fast_hash": 33790551,
    "sort_only": 4177315.5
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
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at",
     "split-at.html"
    ]
   ]
  ]
 ]
};
