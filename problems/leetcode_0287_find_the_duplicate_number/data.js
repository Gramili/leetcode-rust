// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_count": "pub fn find_duplicate(nums: Vec<i32>) -> i32 {\n    let n = nums.len() as i32 - 1;\n    let mut answer = 0;\n    // viši bitovi su nula i u najvećem broju, n\n    for bit in 0..=n.ilog2() {\n        // koliko brojeva iz niza ima jedinicu na ovom mestu\n        let have: i32 = nums.iter().map(|x| x >> bit & 1).sum();\n        // koliko bi ih bilo da je tu svaki od 1 do n, tačno jednom\n        let normal: i32 = (1..=n).map(|x| x >> bit & 1).sum();\n        // višak jedinica može da donese samo ponovljen broj\n        if have > normal {\n            answer |= 1 << bit;\n        }\n    }\n    answer\n}\n",
  "brute_force": "pub fn find_duplicate(nums: Vec<i32>) -> i32 {\n    for (i, x) in nums.iter().enumerate() {\n        // svaki par mesta se gleda jednom, pa je dovoljno gledati desno\n        if nums[i + 1..].contains(x) {\n            return *x;\n        }\n    }\n    unreachable!(\"n + 1 brojeva od 1 do n: neki se ponavlja\")\n}\n",
  "count_half": "pub fn find_duplicate(nums: Vec<i32>) -> i32 {\n    // Pola se opseg mogućih odgovora, a ne niz: on nije uređen.\n    let (mut low, mut high) = (1, nums.len() as i32 - 1);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        // različitih vrednosti do middle ima tačno middle\n        let count: i32 = nums.iter().map(|&x| i32::from(x <= middle)).sum();\n        if count > middle {\n            // više brojeva nego vrednosti: ponovljen je među njima\n            high = middle;\n        } else {\n            low = middle + 1;\n        }\n    }\n    low\n}\n",
  "floyd": "pub fn find_duplicate(nums: Vec<i32>) -> i32 {\n    // Vrednosti su od 1 do n, pa je svaka ispravno mesto u nizu.\n    let next = |at: usize| nums[at] as usize;\n    // Na mesto 0 ne vodi nijedna, pa je početak sigurno van kruga.\n    let (mut slow, mut fast) = (next(0), next(next(0)));\n    // Prva faza: brzi pravi dva koraka i stigne sporog u krugu.\n    while slow != fast {\n        slow = next(slow);\n        fast = next(next(fast));\n    }\n    // Druga faza: jedan od početka, drugi sa mesta susreta.\n    let mut start = 0;\n    while start != slow {\n        start = next(start);\n        slow = next(slow);\n    }\n    // Ulaz u krug: na njega vode dva mesta, dakle dva ista broja.\n    start as i32\n}\n",
  "seen_table": "pub fn find_duplicate(nums: Vec<i32>) -> i32 {\n    // vrednosti su od 1 do n, a dužina je n + 1, pa polje n postoji\n    let mut seen = vec![false; nums.len()];\n    for x in nums {\n        // replace štiklira polje i vrati šta je u njemu bilo pre toga\n        if std::mem::replace(&mut seen[x as usize], true) {\n            return x;\n        }\n    }\n    unreachable!(\"n + 1 brojeva od 1 do n: neki se ponavlja\")\n}\n"
 },
 "bench": {
  "shuffled": [
   {
    "n": 10,
    "brute_force": 38.2,
    "seen_table": 45.6,
    "count_half": 33.7,
    "bit_count": 41.3,
    "floyd": 41.5,
    "brent": 47.4,
    "sorting": 101.3,
    "buckets": 127.4
   },
   {
    "n": 30,
    "brute_force": 104,
    "seen_table": 58.8,
    "count_half": 65.6,
    "bit_count": 90.6,
    "floyd": 85.8,
    "brent": 107.7,
    "sorting": 203.8,
    "buckets": 181.5
   },
   {
    "n": 100,
    "brute_force": 408,
    "seen_table": 134.2,
    "count_half": 136.1,
    "bit_count": 259.7,
    "floyd": 246.8,
    "brent": 328.8,
    "sorting": 923.6,
    "buckets": 383.4
   },
   {
    "n": 1000,
    "brute_force": 26022.3,
    "seen_table": 642.6,
    "count_half": 1345,
    "bit_count": 2966.5,
    "floyd": 2353.3,
    "brent": 3203.8,
    "sorting": 11534.4,
    "buckets": 2235.4
   },
   {
    "n": 10000,
    "brute_force": 2417249.4,
    "seen_table": 6074.7,
    "count_half": 17291.9,
    "bit_count": 40552.1,
    "floyd": 27229.8,
    "brent": 36149.2,
    "sorting": 143342.2,
    "buckets": 18762.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "seen_table": 87923,
    "count_half": 273537.5,
    "bit_count": 539829.4,
    "floyd": 943666.8,
    "brent": 1127061.1,
    "sorting": 1719076.6,
    "buckets": 186750.9
   }
  ],
  "repeated": [
   {
    "n": 10,
    "brute_force": 24.8,
    "seen_table": 44.9,
    "count_half": 34.2,
    "bit_count": 41.4,
    "floyd": 23.4,
    "brent": 24.8,
    "sorting": 87.8,
    "buckets": 128.8
   },
   {
    "n": 30,
    "brute_force": 31,
    "seen_table": 43.7,
    "count_half": 60.2,
    "bit_count": 90.6,
    "floyd": 27.9,
    "brent": 30,
    "sorting": 196.4,
    "buckets": 181.7
   },
   {
    "n": 100,
    "brute_force": 39.2,
    "seen_table": 51.6,
    "count_half": 135.8,
    "bit_count": 260.7,
    "floyd": 37.3,
    "brent": 40.9,
    "sorting": 589.8,
    "buckets": 386
   },
   {
    "n": 1000,
    "brute_force": 174.7,
    "seen_table": 89.7,
    "count_half": 1355.1,
    "bit_count": 2971.3,
    "floyd": 53.8,
    "brent": 59.3,
    "sorting": 6673.9,
    "buckets": 2471
   },
   {
    "n": 10000,
    "brute_force": 1534.3,
    "seen_table": 538.9,
    "count_half": 17176.6,
    "bit_count": 40411,
    "floyd": 154.3,
    "brent": 158.8,
    "sorting": 80604.6,
    "buckets": 20299.8
   },
   {
    "n": 100000,
    "brute_force": null,
    "seen_table": 7391.9,
    "count_half": 274061.2,
    "bit_count": 541313.4,
    "floyd": 224.8,
    "brent": 237.9,
    "sorting": 932684.8,
    "buckets": 200744.6
   }
  ],
  "chain": [
   {
    "n": 10,
    "brute_force": 39.9,
    "seen_table": 44.6,
    "count_half": 33.6,
    "bit_count": 41.3,
    "floyd": 42.6,
    "brent": 51,
    "sorting": 100.4,
    "buckets": 126
   },
   {
    "n": 30,
    "brute_force": 102,
    "seen_table": 55.4,
    "count_half": 59.1,
    "bit_count": 89.6,
    "floyd": 110.1,
    "brent": 135.6,
    "sorting": 203.6,
    "buckets": 178.1
   },
   {
    "n": 100,
    "brute_force": 402.5,
    "seen_table": 100.1,
    "count_half": 129.9,
    "bit_count": 257,
    "floyd": 337.9,
    "brent": 459.4,
    "sorting": 871.1,
    "buckets": 374
   },
   {
    "n": 1000,
    "brute_force": 26857.5,
    "seen_table": 667.9,
    "count_half": 1330.7,
    "bit_count": 2960.2,
    "floyd": 3279.3,
    "brent": 4509.7,
    "sorting": 11654.2,
    "buckets": 2189.4
   },
   {
    "n": 10000,
    "brute_force": 2506208.9,
    "seen_table": 6013.3,
    "count_half": 17163.8,
    "bit_count": 40552,
    "floyd": 40601,
    "brent": 53232.2,
    "sorting": 143440,
    "buckets": 18757.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "seen_table": 94903.8,
    "count_half": 277788.9,
    "bit_count": 542003,
    "floyd": 1361201.2,
    "brent": 1726479.5,
    "sorting": 1713376.2,
    "buckets": 188069.1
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Counting bits by position",
     "brojanje-bitova-po-mestu.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ]
   ]
  ]
 ]
};
