// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "each_cookie": "pub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {\n    // Deca koja još čekaju.\n    let mut waiting = g;\n    let mut content = 0;\n    for size in s {\n        // Od dece kojima je ovaj kolač dovoljan uzima se najzahtevnije:\n        // skromnijima će lakše odgovarati i neki drugi kolač.\n        let fits = waiting\n            .iter()\n            .enumerate()\n            .filter(|&(_, &need)| need <= size);\n        if let Some((child, _)) = fits.max_by_key(|&(_, &need)| need) {\n            // Na mesto usluženog dolazi poslednje, bez pomeranja ostalih.\n            waiting.swap_remove(child);\n            content += 1;\n        }\n    }\n    content\n}\n",
  "smallest_enough": "use std::collections::BTreeMap;\n\npub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {\n    // Veličina kolača i koliko takvih je ostalo.\n    let mut left: BTreeMap<i32, u32> = BTreeMap::new();\n    for size in s {\n        *left.entry(size).or_insert(0) += 1;\n    }\n    let mut content = 0;\n    for need in g {\n        // Prvi od veličine need naviše je najmanji dovoljan.\n        if let Some((&size, count)) = left.range_mut(need..).next() {\n            *count -= 1;\n            // Potrošena veličina mora da nestane, inače bi je našlo\n            // i sledeće dete.\n            if *count == 0 {\n                left.remove(&size);\n            }\n            content += 1;\n        }\n    }\n    content\n}\n",
  "two_pointers": "pub fn find_content_children(mut g: Vec<i32>, mut s: Vec<i32>) -> i32 {\n    // Dece ima više nego kolača: dovoljno je onoliko najskromnijih koliko\n    // je kolača, pa se ostala odvoje pre uređivanja.\n    if s.len() < g.len() {\n        g.select_nth_unstable(s.len());\n        g.truncate(s.len());\n    }\n    g.sort_unstable();\n    s.sort_unstable();\n    // Broj zadovoljnih je ujedno i mesto deteta koje je sada na redu.\n    let mut content = 0;\n    for size in s {\n        match g.get(content) {\n            // Kolač je dovoljan, pa na red dolazi sledeće dete.\n            Some(&need) if need <= size => content += 1,\n            // Premali i za najskromnije koje čeka: ne treba nikome.\n            Some(_) => {}\n            // Više nema dece koja čekaju.\n            None => break,\n        }\n    }\n    content as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "each_cookie": 284.9,
    "smallest_enough": 785.9,
    "two_pointers": 226
   },
   {
    "n": 100,
    "each_cookie": 14056.3,
    "smallest_enough": 14911.1,
    "two_pointers": 2375.2
   },
   {
    "n": 1000,
    "each_cookie": 1062638.6,
    "smallest_enough": 217956.9,
    "two_pointers": 30493.2
   },
   {
    "n": 10000,
    "each_cookie": 121319642.5,
    "smallest_enough": 2711524,
    "two_pointers": 372480.2
   },
   {
    "n": 30000,
    "each_cookie": null,
    "smallest_enough": 9110416,
    "two_pointers": 1212577
   }
  ],
  "sorted": [
   {
    "n": 10,
    "each_cookie": 200.7,
    "smallest_enough": 595,
    "two_pointers": 66.4
   },
   {
    "n": 100,
    "each_cookie": 7158.6,
    "smallest_enough": 10021.2,
    "two_pointers": 540.2
   },
   {
    "n": 1000,
    "each_cookie": 363188.2,
    "smallest_enough": 138713.7,
    "two_pointers": 4729.3
   },
   {
    "n": 10000,
    "each_cookie": 31014391,
    "smallest_enough": 1558693.5,
    "two_pointers": 48730.1
   },
   {
    "n": 30000,
    "each_cookie": null,
    "smallest_enough": 5180501,
    "two_pointers": 144771
   }
  ],
  "few": [
   {
    "n": 10,
    "each_cookie": 171,
    "smallest_enough": 382.7,
    "two_pointers": 152.1
   },
   {
    "n": 100,
    "each_cookie": 1144.9,
    "smallest_enough": 855,
    "two_pointers": 424.1
   },
   {
    "n": 1000,
    "each_cookie": 10418.1,
    "smallest_enough": 5759.1,
    "two_pointers": 2505.2
   },
   {
    "n": 10000,
    "each_cookie": 125596.7,
    "smallest_enough": 54416.3,
    "two_pointers": 21803.4
   },
   {
    "n": 30000,
    "each_cookie": 301046.1,
    "smallest_enough": 161655,
    "two_pointers": 61527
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
     "Greedy",
     "pohlepni-izbor.html"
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
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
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
     "BTreeMap",
     "btreemap.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
