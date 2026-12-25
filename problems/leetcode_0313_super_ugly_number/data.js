// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "check_each": "/// Broj je na spisku ako posle skidanja svih zadatih činilaca ostane 1.\npub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {\n    let is_ugly = |mut x: i32| {\n        for p in &primes {\n            while x % p == 0 {\n                x /= p;\n            }\n        }\n        x == 1\n    };\n\n    let mut found = 0;\n    let mut x = 0;\n    while found < n {\n        x += 1;\n        if is_ugly(x) {\n            found += 1;\n        }\n    }\n    x\n}\n",
  "pointers": "/// Svaki član osim prvog je neki zadati činilac puta raniji član.\npub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {\n    let n = n as usize;\n    let mut ugly = Vec::with_capacity(n);\n    ugly.push(1);\n    // at[k]: koji član čeka množenje k-tim činiocem\n    // next[k]: taj proizvod, dakle kandidat k-tog činioca\n    let mut at = vec![0; primes.len()];\n    let mut next = primes.clone();\n    while ugly.len() < n {\n        let smallest = next.iter().copied().fold(i32::MAX, i32::min);\n        ugly.push(smallest);\n        let lanes = next.iter_mut().zip(&mut at).zip(&primes);\n        for ((candidate, i), p) in lanes {\n            // pomeraju se svi koji su ga ponudili, inače bi se ponovio\n            if *candidate == smallest {\n                *i += 1;\n                // proizvod sme da ne stane: tada nikad nije najmanji\n                *candidate = p.saturating_mul(ugly[*i]);\n            }\n        }\n    }\n    ugly[n - 1]\n}\n",
  "winner_tree": "/// Listovi su kandidati, po jedan za svaki činilac; čvor čuva manjeg.\npub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {\n    // kandidat u gornja 32 bita, redni broj činioca u donja: jedan broj\n    // se poredi odjednom, a uz najmanjeg se odmah zna i čiji je\n    let pack = |value: i32, k: usize| ((value as u64) << 32) | k as u64;\n\n    let n = n as usize;\n    let mut ugly = Vec::with_capacity(n);\n    ugly.push(1);\n    let mut at = vec![0; primes.len()];\n    // deca čvora i su 2i i 2i + 1, a listovi su u drugoj polovini\n    let leaves = primes.len();\n    let mut tree = vec![0; 2 * leaves];\n    for (k, &p) in primes.iter().enumerate() {\n        tree[leaves + k] = pack(p, k);\n    }\n    for i in (1..leaves).rev() {\n        tree[i] = tree[2 * i].min(tree[2 * i + 1]);\n    }\n\n    while ugly.len() < n {\n        let candidate = (tree[1] >> 32) as i32;\n        let k = tree[1] as u32 as usize;\n        // isti broj od drugog činioca stiže odmah zatim, i preskače se\n        if candidate != ugly[ugly.len() - 1] {\n            ugly.push(candidate);\n        }\n        at[k] += 1;\n        // proizvod sme da ne stane: tada nikad nije najmanji\n        let mut winner = pack(primes[k].saturating_mul(ugly[at[k]]), k);\n        let mut i = leaves + k;\n        tree[i] = winner;\n        // naviše do korena; i ^ 1 je drugo dete istog roditelja\n        while i > 1 {\n            winner = winner.min(tree[i ^ 1]);\n            i /= 2;\n            tree[i] = winner;\n        }\n    }\n    ugly[n - 1]\n}\n"
 },
 "bench": {
  "k4": [
   {
    "n": 1,
    "check_each": 29.2,
    "pointers": 79,
    "winner_tree": 94.9,
    "heap": 75.8,
    "packed_heap": 85.5,
    "all_products": 40.8
   },
   {
    "n": 10,
    "check_each": 1212.3,
    "pointers": 164.9,
    "winner_tree": 191.2,
    "heap": 211.4,
    "packed_heap": 183.6,
    "all_products": 431.2
   },
   {
    "n": 100,
    "check_each": 1987965.8,
    "pointers": 1572.8,
    "winner_tree": 2058.5,
    "heap": 3040.9,
    "packed_heap": 2491.9,
    "all_products": 6080.6
   },
   {
    "n": 1000,
    "check_each": null,
    "pointers": 15618.6,
    "winner_tree": 27606.2,
    "heap": 36283.1,
    "packed_heap": 31660.5,
    "all_products": 88055.8
   }
  ],
  "k30": [
   {
    "n": 1,
    "check_each": 108.5,
    "pointers": 92,
    "winner_tree": 199.4,
    "heap": 170.4,
    "packed_heap": 133.7,
    "all_products": 41
   },
   {
    "n": 10,
    "check_each": 3396,
    "pointers": 396.6,
    "winner_tree": 300.9,
    "heap": 317.8,
    "packed_heap": 237.4,
    "all_products": 1161.4
   },
   {
    "n": 100,
    "check_each": 95047.9,
    "pointers": 4723.4,
    "winner_tree": 2399.7,
    "heap": 4119.9,
    "packed_heap": 2867,
    "all_products": 15582.7
   },
   {
    "n": 1000,
    "check_each": 3371667.5,
    "pointers": 50854.2,
    "winner_tree": 34189.7,
    "heap": 63719.9,
    "packed_heap": 41118.3,
    "all_products": 249736.2
   },
   {
    "n": 10000,
    "check_each": 88616782,
    "pointers": 547974.2,
    "winner_tree": 435606.9,
    "heap": 896774,
    "packed_heap": 562378.1,
    "all_products": 3633455
   },
   {
    "n": 100000,
    "check_each": null,
    "pointers": 5921413,
    "winner_tree": 5601207,
    "heap": 11896112,
    "packed_heap": 7192602,
    "all_products": null
   }
  ],
  "k100": [
   {
    "n": 1,
    "check_each": 338.1,
    "pointers": 133.1,
    "winner_tree": 375.2,
    "heap": 451.7,
    "packed_heap": 248.5,
    "all_products": 48.1
   },
   {
    "n": 10,
    "check_each": 7965.1,
    "pointers": 933.7,
    "winner_tree": 508.3,
    "heap": 599.8,
    "packed_heap": 364.3,
    "all_products": 2900.3
   },
   {
    "n": 100,
    "check_each": 119502.9,
    "pointers": 9756.7,
    "winner_tree": 2872,
    "heap": 4725.3,
    "packed_heap": 3428.1,
    "all_products": 31355.2
   },
   {
    "n": 1000,
    "check_each": 2460807,
    "pointers": 100344.8,
    "winner_tree": 34007.2,
    "heap": 66790.5,
    "packed_heap": 46285.8,
    "all_products": 395428.4
   },
   {
    "n": 10000,
    "check_each": 53700712,
    "pointers": 1033146.5,
    "winner_tree": 418538.3,
    "heap": 916161.4,
    "packed_heap": 623981.3,
    "all_products": 5952910
   },
   {
    "n": 100000,
    "check_each": null,
    "pointers": 10772840,
    "winner_tree": 5161297,
    "heap": 11879422,
    "packed_heap": 7651647,
    "all_products": null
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Smooth numbers",
     "glatki-brojevi.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Segment tree",
     "segmentno-stablo.html"
    ],
    [
     "Trial division",
     "probno-deljenje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Segment tree",
     "segmentno-stablo.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "saturating_mul",
     "saturating-mul.html"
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
