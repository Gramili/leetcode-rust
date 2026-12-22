// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Vreme O(n²), dodatna memorija O(n).\npub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Samo na ivici nečije visine obris može da se promeni.\n    let mut edges: Vec<i32> = Vec::with_capacity(2 * buildings.len());\n    edges.extend(buildings.iter().flat_map(|b| [b[0], b[1]]));\n    edges.sort_unstable();\n    edges.dedup();\n\n    let mut outline: Vec<Vec<i32>> = Vec::new();\n    for x in edges {\n        // Desna ivica ne pripada zgradi: na njoj se već vidi šta je iza.\n        let height = buildings\n            .iter()\n            .filter(|b| b[0] <= x && x < b[1])\n            .map(|b| b[2])\n            .max()\n            .unwrap_or(0);\n        // Ista visina kao do sada nije nova tačka.\n        if outline.last().map_or(0, |point| point[1]) != height {\n            outline.push(vec![x, height]);\n        }\n    }\n    outline\n}\n",
  "heap_sweep": "use std::collections::BinaryHeap;\n\n/// Vreme O(n log n), dodatna memorija O(n).\npub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Zgrade iz zadatka su već uređene po levoj ivici.\n    let mut coming = buildings.iter().peekable();\n    // (visina, desna ivica); na vrhu je najviša.\n    let mut heap: BinaryHeap<(i32, i32)> = BinaryHeap::new();\n    let mut outline: Vec<Vec<i32>> = Vec::new();\n    loop {\n        // Dok najviša traje, samo nova zgrada može nešto da promeni.\n        let x = match (coming.peek(), heap.peek()) {\n            (Some(b), Some(&(_, right))) => right.min(b[0]),\n            (Some(b), None) => b[0],\n            (None, Some(&(_, right))) => right,\n            (None, None) => return outline,\n        };\n        // Prvo uđu sve koje ovde počinju, pa se nula između dve zgrade\n        // koje se dodiruju nikad ne vidi.\n        while let Some(b) = coming.next_if(|b| b[0] == x) {\n            heap.push((b[2], b[1]));\n        }\n        // Završena smeta samo na vrhu. One ispod ne menjaju odgovor.\n        while heap.peek().is_some_and(|&(_, right)| right <= x) {\n            heap.pop();\n        }\n        let height = heap.peek().map_or(0, |&(height, _)| height);\n        if outline.last().map_or(0, |point| point[1]) != height {\n            outline.push(vec![x, height]);\n        }\n    }\n}\n",
  "merge_halves": "/// Vreme O(n log n), dodatna memorija O(n).\npub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    type Outline = Vec<(i32, i32)>;\n\n    fn outline_of(buildings: &[Vec<i32>]) -> Outline {\n        if let [b] = buildings {\n            // Jedna zgrada: skok na njenu visinu, pa pad na tlo.\n            return vec![(b[0], b[2]), (b[1], 0)];\n        }\n        let (a, b) = buildings.split_at(buildings.len() / 2);\n        merge(&outline_of(a), &outline_of(b))\n    }\n\n    fn merge(a: &[(i32, i32)], b: &[(i32, i32)]) -> Outline {\n        let mut merged = Outline::with_capacity(a.len() + b.len());\n        let (mut i, mut j) = (0, 0);\n        // Visina svakog obrisa levo od prve neobrađene tačke.\n        let (mut height_a, mut height_b) = (0, 0);\n        while i < a.len() || j < b.len() {\n            // Sledeće mesto na kom se bar jedan obris menja.\n            let at_a = a.get(i).map(|p| p.0);\n            let at_b = b.get(j).map(|p| p.0);\n            let x = match (at_a, at_b) {\n                (Some(p), Some(q)) => p.min(q),\n                (p, q) => p.or(q).unwrap(),\n            };\n            // Na istom mestu mogu da se promene oba.\n            if at_a == Some(x) {\n                height_a = a[i].1;\n                i += 1;\n            }\n            if at_b == Some(x) {\n                height_b = b[j].1;\n                j += 1;\n            }\n            let height = height_a.max(height_b);\n            if merged.last().map_or(0, |p| p.1) != height {\n                merged.push((x, height));\n            }\n        }\n        merged\n    }\n\n    let outline = outline_of(&buildings);\n    outline.into_iter().map(|(x, h)| vec![x, h]).collect()\n}\n",
  "ordered_set": "use std::collections::BTreeSet;\n\n/// Vreme O(n log n), dodatna memorija O(n).\npub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Svaka zgrada ima dva događaja: (mesto, koja je zgrada).\n    let mut events: Vec<(i32, usize)> = Vec::new();\n    for (i, b) in buildings.iter().enumerate() {\n        events.push((b[0], i));\n        events.push((b[1], i));\n    }\n    events.sort_unstable();\n\n    // Uz visinu ide i broj zgrade, da bi dve iste visine ostale dve.\n    let mut alive: BTreeSet<(i32, usize)> = BTreeSet::new();\n    let mut outline: Vec<Vec<i32>> = Vec::new();\n    // Sve ivice na istom mestu se obrade zajedno, pa tek onda gleda visina.\n    for stop in events.chunk_by(|a, b| a.0 == b.0) {\n        let x = stop[0].0;\n        for &(_, i) in stop {\n            let b = &buildings[i];\n            if b[0] == x {\n                alive.insert((b[2], i));\n            } else {\n                alive.remove(&(b[2], i));\n            }\n        }\n        let height = alive.last().map_or(0, |&(height, _)| height);\n        if outline.last().map_or(0, |point| point[1]) != height {\n            outline.push(vec![x, height]);\n        }\n    }\n    outline\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "brute_force": 1220.1,
    "ordered_set": 1432.2,
    "merge_halves": 973.1,
    "heap_sweep": 772.6
   },
   {
    "n": 100,
    "brute_force": 33400.7,
    "ordered_set": 15656.7,
    "merge_halves": 10815.3,
    "heap_sweep": 7451.5
   },
   {
    "n": 1000,
    "brute_force": 2378782.7,
    "ordered_set": 158040.8,
    "merge_halves": 118062.7,
    "heap_sweep": 76076.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "ordered_set": 1747250.3,
    "merge_halves": 1271730.5,
    "heap_sweep": 771487
   }
  ],
  "many": [
   {
    "n": 10,
    "brute_force": 1451.8,
    "ordered_set": 1423.7,
    "merge_halves": 1060.6,
    "heap_sweep": 803.6
   },
   {
    "n": 100,
    "brute_force": 41457.9,
    "ordered_set": 17662.5,
    "merge_halves": 9389.4,
    "heap_sweep": 7180.6
   },
   {
    "n": 1000,
    "brute_force": 2767158.1,
    "ordered_set": 213463,
    "merge_halves": 92937.4,
    "heap_sweep": 74210.9
   },
   {
    "n": 10000,
    "brute_force": null,
    "ordered_set": 2719975.5,
    "merge_halves": 996963.8,
    "heap_sweep": 932810.4
   }
  ],
  "pyramid": [
   {
    "n": 10,
    "brute_force": 1202.7,
    "ordered_set": 1635.1,
    "merge_halves": 1149.8,
    "heap_sweep": 1086.5
   },
   {
    "n": 100,
    "brute_force": 41360.8,
    "ordered_set": 22049.6,
    "merge_halves": 16632.6,
    "heap_sweep": 11049.6
   },
   {
    "n": 1000,
    "brute_force": 2920703.7,
    "ordered_set": 258110.3,
    "merge_halves": 191961,
    "heap_sweep": 128966.1
   },
   {
    "n": 10000,
    "brute_force": null,
    "ordered_set": 2991330.5,
    "merge_halves": 2362860,
    "heap_sweep": 1638489.7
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
     "Intervals",
     "intervali.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Lazy deletion",
     "lenjo-brisanje.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Sweep line",
     "pokretna-linija.html"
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
     "BTreeSet",
     "btreeset.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "dedup",
     "dedup.html"
    ],
    [
     "flat_map",
     "flat-map.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
