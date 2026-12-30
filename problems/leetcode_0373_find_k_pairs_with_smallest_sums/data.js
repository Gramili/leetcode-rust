// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {\n    // zbir ide napred, jer se trojke porede redom po članovima\n    let mut all = Vec::with_capacity(nums1.len() * nums2.len());\n    for &a in &nums1 {\n        for &b in &nums2 {\n            all.push((i64::from(a) + i64::from(b), a, b));\n        }\n    }\n    let k = k as usize;\n    // za k koje je bar koliko i parova nema šta da se odbaci\n    if k < all.len() {\n        all.select_nth_unstable(k);\n        all.truncate(k);\n    }\n    all.sort_unstable();\n    all.into_iter().map(|(_, a, b)| vec![a, b]).collect()\n}\n",
  "candidates": "pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {\n    let k = k as usize;\n    let mut near = Vec::new();\n    for (i, &a) in nums1.iter().enumerate().take(k) {\n        // Par (i, j) je poslednji u pravougaoniku od (i + 1)(j + 1) parova,\n        // a nijedan od njih nema veći zbir. Dalje od k parova ne treba ići.\n        for &b in nums2.iter().take(k / (i + 1)) {\n            near.push((i64::from(a) + i64::from(b), a, b));\n        }\n    }\n    // odavde je isto kao kod grube sile, samo je spisak mnogo kraći\n    if k < near.len() {\n        near.select_nth_unstable(k);\n        near.truncate(k);\n    }\n    near.sort_unstable();\n    near.into_iter().map(|(_, a, b)| vec![a, b]).collect()\n}\n",
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\nuse std::collections::binary_heap::PeekMut;\n\npub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {\n    let k = k as usize;\n    let entry = |i: usize, j: usize| {\n        // Reverse: na vrhu gomile treba da bude najmanji zbir\n        Reverse((i64::from(nums1[i]) + i64::from(nums2[j]), i, j))\n    };\n    // u gomili je iz svakog otvorenog reda samo prvi neuzeti par\n    let mut heap = BinaryHeap::from([entry(0, 0)]);\n    let mut pairs = Vec::new();\n    while pairs.len() < k {\n        // prazna gomila: parova je manje od k, i svi su već uzeti\n        let Some(mut top) = heap.peek_mut() else {\n            break;\n        };\n        let Reverse((_, i, j)) = *top;\n        pairs.push(vec![nums1[i], nums2[j]]);\n        if j + 1 < nums2.len() {\n            // sledeći iz istog reda dolazi pravo na mesto uzetog\n            *top = entry(i, j + 1);\n            drop(top);\n        } else {\n            PeekMut::pop(top);\n        }\n        // red ispod se otvara tek kad mu je početak došao na red\n        if j == 0 && i + 1 < nums1.len() {\n            heap.push(entry(i + 1, 0));\n        }\n    }\n    pairs\n}\n",
  "sum_search": "pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {\n    let k = (k as usize).min(nums1.len() * nums2.len());\n    // od svakog niza je dovoljno prvih k brojeva\n    let rows = &nums1[..k.min(nums1.len())];\n    let columns = &nums2[..k.min(nums2.len())];\n    let sum = |a: i32, b: i32| i64::from(a) + i64::from(b);\n\n    // Traženi zbir je između low i high; oba su uvek zbirovi nekog para.\n    let mut low = sum(rows[0], columns[0]);\n    let mut high = sum(rows[rows.len() - 1], columns[columns.len() - 1]);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        // koliko parova ima zbir do middle, i koji su zbirovi oko njega\n        let (mut width, mut total) = (columns.len(), 0);\n        let (mut below, mut above) = (low, high);\n        for &a in rows {\n            // širina se kroz redove samo smanjuje\n            while width > 0 && sum(a, columns[width - 1]) > middle {\n                above = above.min(sum(a, columns[width - 1]));\n                width -= 1;\n            }\n            if width == 0 {\n                break; // ni u jednom redu ispod nema zbira do middle\n            }\n            below = below.max(sum(a, columns[width - 1]));\n            total += width;\n        }\n        if total >= k {\n            high = below;\n        } else {\n            low = above;\n        }\n    }\n\n    // ispod granice je manje od k parova, i svi ulaze\n    let (mut chosen, mut on_border) = (Vec::with_capacity(k), Vec::new());\n    for &a in rows {\n        let below = columns.partition_point(|&b| sum(a, b) < low);\n        chosen.extend(columns[..below].iter().map(|&b| (sum(a, b), a, b)));\n        let equal = columns[below..].iter().take_while(|&&b| sum(a, b) == low);\n        // na samoj granici ih ume da bude i previše\n        let room = k - on_border.len();\n        on_border.extend(equal.take(room).map(|&b| (low, a, b)));\n    }\n    chosen.sort_unstable();\n    let rest = k - chosen.len();\n    chosen.extend(on_border.into_iter().take(rest));\n    chosen.into_iter().map(|(_, a, b)| vec![a, b]).collect()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 1226.5,
    "candidates": 846.1,
    "heap": 751.5,
    "sum_search": 970.1,
    "pop_push": 830.1,
    "all_rows": 782.5
   },
   {
    "n": 100,
    "brute_force": 60824.6,
    "candidates": 11059.9,
    "heap": 8275.1,
    "sum_search": 12914.9,
    "pop_push": 9747.4,
    "all_rows": 12139.6
   },
   {
    "n": 1000,
    "brute_force": 7600605.5,
    "candidates": 138757.3,
    "heap": 80632.4,
    "sum_search": 136602.8,
    "pop_push": 97269,
    "all_rows": 132217
   },
   {
    "n": 10000,
    "brute_force": null,
    "candidates": 1485904.5,
    "heap": 828218.5,
    "sum_search": 1519270,
    "pop_push": 1001265,
    "all_rows": 1584900
   }
  ],
  "column": [
   {
    "n": 10,
    "brute_force": 1030.4,
    "candidates": 824.9,
    "heap": 965,
    "sum_search": 755.1,
    "pop_push": 1026.7,
    "all_rows": 770.9
   },
   {
    "n": 100,
    "brute_force": 57137.5,
    "candidates": 10735.6,
    "heap": 9347.4,
    "sum_search": 11141.1,
    "pop_push": 10021.6,
    "all_rows": 9955.5
   },
   {
    "n": 1000,
    "brute_force": 7122827.5,
    "candidates": 112107.2,
    "heap": 112891.1,
    "sum_search": 128835.1,
    "pop_push": 117545.8,
    "all_rows": 109561.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "candidates": 1297534.8,
    "heap": 1302004.5,
    "sum_search": 1527929.5,
    "pop_push": 1334269.2,
    "all_rows": 1248595.5
   }
  ],
  "row": [
   {
    "n": 10,
    "brute_force": 1147.1,
    "candidates": 794.7,
    "heap": 645,
    "sum_search": 672.9,
    "pop_push": 716,
    "all_rows": 801.3
   },
   {
    "n": 100,
    "brute_force": 65395.1,
    "candidates": 10332.3,
    "heap": 5817.8,
    "sum_search": 8886.9,
    "pop_push": 6556.4,
    "all_rows": 10509.7
   },
   {
    "n": 1000,
    "brute_force": 8181478.2,
    "candidates": 116281.8,
    "heap": 57660.8,
    "sum_search": 96870.9,
    "pop_push": 61860.6,
    "all_rows": 118165.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "candidates": 1345443.5,
    "heap": 549449.4,
    "sum_search": 1107820.2,
    "pop_push": 605249.6,
    "all_rows": 1395307.5
   }
  ],
  "square": [
   {
    "n": 10,
    "brute_force": 514.2,
    "candidates": 623,
    "heap": 742.2,
    "sum_search": 630.4,
    "pop_push": 819.8,
    "all_rows": 776.3
   },
   {
    "n": 100,
    "brute_force": 7167.6,
    "candidates": 7804.5,
    "heap": 7685,
    "sum_search": 7560.2,
    "pop_push": 9139.8,
    "all_rows": 8743.8
   },
   {
    "n": 1000,
    "brute_force": 79801.4,
    "candidates": 82769.5,
    "heap": 77932,
    "sum_search": 77316.3,
    "pop_push": 92871.5,
    "all_rows": 99152.3
   },
   {
    "n": 10000,
    "brute_force": 792927.2,
    "candidates": 784919,
    "heap": 810118.8,
    "sum_search": 770974.7,
    "pop_push": 975867.2,
    "all_rows": 1036673
   }
  ],
  "equal": [
   {
    "n": 10,
    "brute_force": 1270.8,
    "candidates": 889.5,
    "heap": 637.4,
    "sum_search": 654.6,
    "pop_push": 695.8,
    "all_rows": 835.8
   },
   {
    "n": 100,
    "brute_force": 74911.9,
    "candidates": 9594.8,
    "heap": 5790.2,
    "sum_search": 7565.5,
    "pop_push": 6546,
    "all_rows": 11373.3
   },
   {
    "n": 1000,
    "brute_force": 8878791.7,
    "candidates": 107819.1,
    "heap": 57830.1,
    "sum_search": 77275.6,
    "pop_push": 63495.7,
    "all_rows": 129140.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "candidates": 1172909,
    "heap": 556258.4,
    "sum_search": 836599.3,
    "pop_push": 610496.4,
    "all_rows": 1546960.5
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Staircase search",
     "stepenicasta-pretraga.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "i64::from",
     "i64-from.html"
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
     "Reverse",
     "reverse.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
