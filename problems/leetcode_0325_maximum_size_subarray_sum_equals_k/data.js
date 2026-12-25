// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// O(n²) vremena, bez dodatne memorije.\npub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {\n    let mut best = 0;\n    for start in 0..nums.len() {\n        // zbir dela nums[start..=end] raste za po jedan broj\n        let mut sum = 0;\n        for (length, &x) in (1..).zip(&nums[start..]) {\n            sum += x;\n            // ne prekida se: i duži deo može da ima isti zbir\n            if sum == k {\n                best = best.max(length);\n            }\n        }\n    }\n    best\n}\n",
  "first_seen": "use std::collections::HashMap;\n\n/// O(n) očekivano, jedan prolaz.\npub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {\n    let mut first = HashMap::with_capacity(nums.len() + 1);\n    // pre prvog broja zbir je 0\n    first.insert(0, 0);\n    let (mut sum, mut best) = (0, 0);\n    for (x, at) in nums.into_iter().zip(1..) {\n        sum += x;\n        // Kasnije mesto sa istim zbirom daje samo kraće delove,\n        // pa se zapisano ne menja.\n        first.entry(sum).or_insert(at);\n        // razlika van opsega i32 sigurno nije nijedan raniji zbir\n        let start = sum.checked_sub(k).and_then(|rest| first.get(&rest));\n        if let Some(start) = start {\n            best = best.max(at - start);\n        }\n    }\n    best\n}\n",
  "open_addressing": "/// O(n) očekivano, jedan prolaz.\npub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {\n    // Bar dvaput više mesta nego zbirova, i to stepen dvojke.\n    let size = (2 * nums.len() + 2).next_power_of_two();\n    let shift = 32 - size.trailing_zeros();\n    // (zbir, prvo mesto). Mesta se broje od 1, pa 0 znači prazno.\n    let mut table = vec![(0, 0); size];\n\n    // Gde zbir stoji, ili prvo prazno mesto ako ga nema.\n    let find = |table: &[(i32, i32)], sum: i32| {\n        // množenje izmeša bitove, a uzimaju se gornji\n        let mixed = (sum as u32).wrapping_mul(0x9E37_79B9);\n        let mut slot = (mixed >> shift) as usize;\n        while table[slot].1 != 0 && table[slot].0 != sum {\n            slot = (slot + 1) % size;\n        }\n        slot\n    };\n\n    // pre prvog broja zbir je 0, i to je mesto broj 1\n    let slot = find(&table, 0);\n    table[slot] = (0, 1);\n    let (mut sum, mut best) = (0, 0);\n    for (x, at) in nums.into_iter().zip(2..) {\n        sum += x;\n        let slot = find(&table, sum);\n        // samo prvo pojavljivanje; kasnija daju kraće delove\n        if table[slot].1 == 0 {\n            table[slot] = (sum, at);\n        }\n        // razlika van opsega i32 sigurno nije nijedan raniji zbir\n        if let Some(rest) = sum.checked_sub(k) {\n            let (_, start) = table[find(&table, rest)];\n            if start != 0 {\n                best = best.max(at - start);\n            }\n        }\n    }\n    best\n}\n",
  "sorted_sums": "/// O(n log n) za svaki ulaz, bez heširanja.\npub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {\n    // (zbir prvih `at` brojeva, at); prazan početak ima zbir 0\n    let mut sums = Vec::with_capacity(nums.len() + 1);\n    let mut sum = 0;\n    sums.push((0, 0));\n    for (x, at) in nums.into_iter().zip(1..) {\n        sum += x;\n        sums.push((sum, at));\n    }\n    // po zbiru, a kod istog zbira po mestu\n    sums.sort_unstable();\n\n    let (mut best, mut j) = (0, 0);\n    for same in sums.chunk_by(|a, b| a.0 == b.0) {\n        // najranije mesto sa ovim zbirom je najbolji početak\n        let (low, start) = same[0];\n        // i64: zbir uvećan za k ne mora da stane u 32 bita\n        let wanted = i64::from(low) + i64::from(k);\n        // Traženi zbirovi rastu, pa se j nikad ne vraća.\n        while j < sums.len() && i64::from(sums[j].0) <= wanted {\n            if i64::from(sums[j].0) == wanted {\n                best = best.max(sums[j].1 - start);\n            }\n            j += 1;\n        }\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 80.4,
    "sorted_sums": 181.2,
    "first_seen": 338.1,
    "open_addressing": 132.4,
    "fast_hasher": 161.7
   },
   {
    "n": 100,
    "brute_force": 6146.6,
    "sorted_sums": 2145.8,
    "first_seen": 3058.7,
    "open_addressing": 926.3,
    "fast_hasher": 1276.8
   },
   {
    "n": 1000,
    "brute_force": 577657.4,
    "sorted_sums": 24700.9,
    "first_seen": 29308.5,
    "open_addressing": 10002.4,
    "fast_hasher": 11667.8
   },
   {
    "n": 10000,
    "brute_force": 57422455.2,
    "sorted_sums": 303515.2,
    "first_seen": 300463.3,
    "open_addressing": 79456.2,
    "fast_hasher": 120996.4
   },
   {
    "n": 200000,
    "brute_force": null,
    "sorted_sums": 7795300,
    "first_seen": 8044970,
    "open_addressing": 2785971,
    "fast_hasher": 4074550
   }
  ],
  "steps": [
   {
    "n": 10,
    "brute_force": 80.5,
    "sorted_sums": 177.1,
    "first_seen": 342.7,
    "open_addressing": 150,
    "fast_hasher": 163.6
   },
   {
    "n": 100,
    "brute_force": 6105.4,
    "sorted_sums": 2068.5,
    "first_seen": 2770.4,
    "open_addressing": 559.3,
    "fast_hasher": 989.4
   },
   {
    "n": 1000,
    "brute_force": 579286.1,
    "sorted_sums": 24038.9,
    "first_seen": 26075,
    "open_addressing": 4125.2,
    "fast_hasher": 8382.1
   },
   {
    "n": 10000,
    "brute_force": 57368030.6,
    "sorted_sums": 283842,
    "first_seen": 258400,
    "open_addressing": 45583.1,
    "fast_hasher": 82948.2
   },
   {
    "n": 200000,
    "brute_force": null,
    "sorted_sums": 6836496,
    "first_seen": 5193351,
    "open_addressing": 855950,
    "fast_hasher": 1648696.5
   }
  ],
  "positive": [
   {
    "n": 10,
    "brute_force": 87.8,
    "sorted_sums": 90.6,
    "first_seen": 344.7,
    "open_addressing": 166.7,
    "fast_hasher": 168.1
   },
   {
    "n": 100,
    "brute_force": 6099.4,
    "sorted_sums": 527,
    "first_seen": 3129.4,
    "open_addressing": 921.6,
    "fast_hasher": 1349.3
   },
   {
    "n": 1000,
    "brute_force": 580462.1,
    "sorted_sums": 4791,
    "first_seen": 29209.3,
    "open_addressing": 10307.8,
    "fast_hasher": 12199.5
   },
   {
    "n": 10000,
    "brute_force": 57441374.4,
    "sorted_sums": 52032.7,
    "first_seen": 294094.2,
    "open_addressing": 79416.1,
    "fast_hasher": 118829.1
   },
   {
    "n": 200000,
    "brute_force": null,
    "sorted_sums": 1050408,
    "first_seen": 7694804,
    "open_addressing": 2762226.5,
    "fast_hasher": 3803648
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
     "Subsequence and subarray",
     "podniz.html"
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
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "HashMap",
     "hashmap.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
