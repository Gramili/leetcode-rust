// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "levels": "use leetcode_types::NestedInteger;\n\npub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {\n    let mut level = nested_list;\n    let mut depth = 1;\n    let mut sum = 0;\n    while !level.is_empty() {\n        // Sadržaj svih spiskova sa ovog nivoa, jedan za drugim.\n        let mut next = Vec::new();\n        for item in level {\n            match item {\n                NestedInteger::Int(number) => sum += number * depth,\n                // Stavke se premeštaju, a ne kopiraju: spisak je naš.\n                NestedInteger::List(inner) => next.extend(inner),\n            }\n        }\n        level = next;\n        depth += 1;\n    }\n    sum\n}\n",
  "open_lists": "use leetcode_types::NestedInteger;\n\npub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {\n    let mut sum = 0;\n    // Za svaki otvoren spisak čuva se iterator, dakle dokle se stiglo.\n    let mut open = vec![nested_list.iter()];\n    while let Some(items) = open.last_mut() {\n        match items.next() {\n            Some(NestedInteger::Int(number)) => sum += number * open.len() as i32,\n            // Spoljni spisak čeka na steku dok se unutrašnji ne pročita.\n            Some(NestedInteger::List(inner)) => open.push(inner.iter()),\n            // Spisak je pročitan do kraja, i vraća se u onaj oko njega.\n            None => drop(open.pop()),\n        }\n    }\n    sum\n}\n",
  "recursion": "use leetcode_types::NestedInteger;\n\npub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {\n    /// Zbir jednog spiska čije stavke stoje na dubini `depth`.\n    fn list_sum(items: &[NestedInteger], depth: i32) -> i32 {\n        let mut sum = 0;\n        for item in items {\n            sum += match item {\n                NestedInteger::Int(number) => number * depth,\n                // Isto pitanje za manji spisak, jedan nivo dublje.\n                NestedInteger::List(inner) => list_sum(inner, depth + 1),\n            };\n        }\n        sum\n    }\n\n    // I spoljni spisak je spisak, pa su njegove stavke na dubini 1.\n    list_sum(&nested_list, 1)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "levels": 367.3,
    "open_lists": 383.6,
    "recursion": 269.7,
    "release": 176.4
   },
   {
    "n": 100,
    "levels": 5102.5,
    "open_lists": 3317.1,
    "recursion": 2748.9,
    "release": 1800.6
   },
   {
    "n": 1000,
    "levels": 40427.2,
    "open_lists": 33092.1,
    "recursion": 29633.1,
    "release": 20675.7
   },
   {
    "n": 10000,
    "levels": 424953.9,
    "open_lists": 366695.3,
    "recursion": 343830.3,
    "release": 205858.8
   }
  ],
  "flat": [
   {
    "n": 10,
    "levels": 107.7,
    "open_lists": 142.5,
    "recursion": 63.5,
    "release": 44.9
   },
   {
    "n": 100,
    "levels": 526.9,
    "open_lists": 484.1,
    "recursion": 300.4,
    "release": 150.8
   },
   {
    "n": 1000,
    "levels": 5633.9,
    "open_lists": 4171.9,
    "recursion": 3653.4,
    "release": 2267.7
   },
   {
    "n": 10000,
    "levels": 62228.8,
    "open_lists": 41704.2,
    "recursion": 39360.1,
    "release": 27167.3
   }
  ],
  "deep": [
   {
    "n": 10,
    "levels": 556.2,
    "open_lists": 441.8,
    "recursion": 261,
    "release": 212
   },
   {
    "n": 100,
    "levels": 4581,
    "open_lists": 3430.4,
    "recursion": 3155.7,
    "release": 2713.2
   },
   {
    "n": 1000,
    "levels": 36627.4,
    "open_lists": 33065.7,
    "recursion": 32290.2,
    "release": 26825.6
   },
   {
    "n": 10000,
    "levels": 522477.9,
    "open_lists": 358361.2,
    "recursion": 362002.2,
    "release": 268575.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "enum",
     "enum.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
