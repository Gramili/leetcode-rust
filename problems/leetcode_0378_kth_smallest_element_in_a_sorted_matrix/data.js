// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flatten": "pub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    // concat prepiše sve redove u jedan niz\n    let mut all = matrix.concat();\n    // k se broji od jedan, a mesta u nizu od nule\n    let (_, kth, _) = all.select_nth_unstable(k as usize - 1);\n    *kth\n}\n",
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\nuse std::collections::binary_heap::PeekMut;\n\npub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    // iz svakog otvorenog reda samo prvi neuzeti broj, i njegovo mesto\n    let mut heap = BinaryHeap::from([Reverse((matrix[0][0], 0, 0))]);\n    // prvih k - 1 brojeva se samo skine\n    for _ in 1..k {\n        let mut top = heap.peek_mut().expect(\"k nije veće od broja polja\");\n        let Reverse((_, row, column)) = *top;\n        if let Some(&next) = matrix[row].get(column + 1) {\n            // sledeći iz istog reda dolazi pravo na mesto uzetog\n            *top = Reverse((next, row, column + 1));\n            drop(top);\n        } else {\n            PeekMut::pop(top);\n        }\n        // red ispod se otvara tek kad je početak ovog reda uzet\n        if column == 0 && row + 1 < matrix.len() {\n            heap.push(Reverse((matrix[row + 1][0], row + 1, 0)));\n        }\n    }\n    heap.peek().expect(\"k nije veće od broja polja\").0.0\n}\n",
  "value_search": "pub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    // najmanji i najveći broj su u uglovima\n    let mut low = matrix[0][0];\n    let mut high = *matrix.last().and_then(|row| row.last()).unwrap();\n    // traženi broj je između low i high, a oba su uvek brojevi iz tabele\n    while low < high {\n        // low + high ume da pređe i32, a kod negativnih se i loše zaokruži\n        let middle = low + (high.abs_diff(low) / 2) as i32;\n\n        // koliko brojeva nije veće od middle, i koji su mu najbliži\n        let (mut width, mut total) = (matrix[0].len(), 0);\n        let (mut below, mut above) = (low, high);\n        for row in &matrix {\n            // kolona koja je ovde prevelika ostaje prevelika i niže\n            while width > 0 && row[width - 1] > middle {\n                above = above.min(row[width - 1]);\n                width -= 1;\n            }\n            if width == 0 {\n                break; // ni u jednom redu ispod nema broja do middle\n            }\n            below = below.max(row[width - 1]);\n            total += width;\n        }\n\n        // granica ne ide na middle, nego na najbliži broj koji postoji\n        if total >= k as usize {\n            high = below;\n        } else {\n            low = above;\n        }\n    }\n    low\n}\n"
 },
 "bench": {
  "middle": [
   {
    "n": 5,
    "flatten": 196.7,
    "heap": 322.2,
    "value_search": 236.6,
    "plain": 871.3
   },
   {
    "n": 10,
    "flatten": 505,
    "heap": 1251,
    "value_search": 697.8,
    "plain": 1912
   },
   {
    "n": 30,
    "flatten": 2588,
    "heap": 12421.3,
    "value_search": 2732.4,
    "plain": 5324.8
   },
   {
    "n": 100,
    "flatten": 25330.2,
    "heap": 168906.3,
    "value_search": 11263.1,
    "plain": 18620.5
   },
   {
    "n": 300,
    "flatten": 230569.8,
    "heap": 1809934.8,
    "value_search": 47158,
    "plain": 67952.5
   }
  ],
  "start": [
   {
    "n": 5,
    "flatten": 180.2,
    "heap": 129.4,
    "value_search": 164.4,
    "plain": 710.6
   },
   {
    "n": 10,
    "flatten": 477.2,
    "heap": 270.6,
    "value_search": 421.5,
    "plain": 1379.2
   },
   {
    "n": 30,
    "flatten": 2358.8,
    "heap": 832.3,
    "value_search": 1229.9,
    "plain": 3586.5
   },
   {
    "n": 100,
    "flatten": 20951.4,
    "heap": 2870.3,
    "value_search": 4048.9,
    "plain": 11360.8
   },
   {
    "n": 300,
    "flatten": 191460.8,
    "heap": 8886.8,
    "value_search": 12867.5,
    "plain": 33295.2
   }
  ],
  "end": [
   {
    "n": 5,
    "flatten": 82.7,
    "heap": 537.9,
    "value_search": 121.2,
    "plain": 487.2
   },
   {
    "n": 10,
    "flatten": 214.3,
    "heap": 2300,
    "value_search": 326.7,
    "plain": 967.7
   },
   {
    "n": 30,
    "flatten": 1323.7,
    "heap": 24202.6,
    "value_search": 1083,
    "plain": 2750
   },
   {
    "n": 100,
    "flatten": 13473.5,
    "heap": 332393.2,
    "value_search": 3923.2,
    "plain": 9122.6
   },
   {
    "n": 300,
    "flatten": 127733.5,
    "heap": 3598656.5,
    "value_search": 14212,
    "plain": 28581
   }
  ],
  "few": [
   {
    "n": 5,
    "flatten": 195.9,
    "heap": 376.6,
    "value_search": 182,
    "plain": 212.5
   },
   {
    "n": 10,
    "flatten": 440,
    "heap": 1578.7,
    "value_search": 404.6,
    "plain": 479.5
   },
   {
    "n": 30,
    "flatten": 2419.6,
    "heap": 9917.8,
    "value_search": 916.6,
    "plain": 1102
   },
   {
    "n": 100,
    "flatten": 24026,
    "heap": 72833.8,
    "value_search": 1988.6,
    "plain": 2255.8
   },
   {
    "n": 300,
    "flatten": 219220.5,
    "heap": 556293,
    "value_search": 5534.5,
    "plain": 6145.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Matrix",
     "matrica.html"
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
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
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
     "Matrix",
     "matrica.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ]
   ]
  ]
 ]
};
