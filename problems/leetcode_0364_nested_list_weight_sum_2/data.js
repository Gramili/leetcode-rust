// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "levels": "use leetcode_types::NestedInteger;\n\npub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {\n    let mut level = nested_list;\n    // Običan zbir svih brojeva do ovog nivoa, bez težina.\n    let mut running = 0;\n    let mut answer = 0;\n    // Nivoi bez brojeva: računaju se tek ako dublje ima još neki broj.\n    let mut waiting = 0;\n    while !level.is_empty() {\n        let mut next = Vec::new();\n        let mut here = 0;\n        let mut has_number = false;\n        for item in level {\n            match item {\n                NestedInteger::Int(number) => {\n                    here += number;\n                    has_number = true;\n                }\n                NestedInteger::List(inner) => next.extend(inner),\n            }\n        }\n        waiting += 1;\n        if has_number {\n            // Prazni nivoi iznad ovog ipak vrede: i oni dižu dubinu.\n            answer += running * (waiting - 1);\n            running += here;\n            // Svi do sada viđeni brojevi dobijaju još po jedno dodavanje.\n            answer += running;\n            waiting = 0;\n        }\n        level = next;\n    }\n    answer\n}\n",
  "one_pass": "use leetcode_types::NestedInteger;\n\npub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {\n    /// Tri broja koja se skupljaju kroz ceo obilazak.\n    #[derive(Default)]\n    struct Totals {\n        plain: i32,\n        weighted: i32,\n        deepest: i32,\n    }\n\n    fn collect(items: &[NestedInteger], depth: i32, totals: &mut Totals) {\n        for item in items {\n            match item {\n                NestedInteger::Int(number) => {\n                    totals.plain += number;\n                    totals.weighted += number * depth;\n                    // Dubinu menja samo broj, a ne prazan spisak.\n                    totals.deepest = totals.deepest.max(depth);\n                }\n                NestedInteger::List(inner) => collect(inner, depth + 1, totals),\n            }\n        }\n    }\n\n    let mut totals = Totals::default();\n    collect(&nested_list, 1, &mut totals);\n    // Zbir od broj · (D + 1 - dubina), a D + 1 je svuda isto.\n    (totals.deepest + 1) * totals.plain - totals.weighted\n}\n",
  "two_passes": "use leetcode_types::NestedInteger;\n\npub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {\n    /// Najveća dubina na kojoj stoji neki broj, ili 0 ako brojeva nema.\n    fn deepest(items: &[NestedInteger], depth: i32) -> i32 {\n        let mut most = 0;\n        for item in items {\n            most = most.max(match item {\n                // Samo broj javlja dubinu; prazan spisak je preskočen.\n                NestedInteger::Int(_) => depth,\n                NestedInteger::List(inner) => deepest(inner, depth + 1),\n            });\n        }\n        most\n    }\n\n    /// Zbir jednog spiska čije stavke vrede `weight` puta.\n    fn list_sum(items: &[NestedInteger], weight: i32) -> i32 {\n        let mut sum = 0;\n        for item in items {\n            sum += match item {\n                NestedInteger::Int(number) => number * weight,\n                // Jedan nivo dublje vredi za jedan manje.\n                NestedInteger::List(inner) => list_sum(inner, weight - 1),\n            };\n        }\n        sum\n    }\n\n    // Stavke spoljnog spiska vrede najviše: koliko ima dubina.\n    let top = deepest(&nested_list, 1);\n    list_sum(&nested_list, top)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "two_passes": 367.2,
    "levels": 374.8,
    "one_pass": 274.7,
    "release": 177.3
   },
   {
    "n": 100,
    "two_passes": 3738.2,
    "levels": 4983.3,
    "one_pass": 2814.9,
    "release": 1788.8
   },
   {
    "n": 1000,
    "two_passes": 40901.7,
    "levels": 40776.2,
    "one_pass": 30288.8,
    "release": 20766.8
   },
   {
    "n": 10000,
    "two_passes": 434959.5,
    "levels": 445351.3,
    "one_pass": 349189.3,
    "release": 207313.6
   }
  ],
  "flat": [
   {
    "n": 10,
    "two_passes": 84.1,
    "levels": 114.5,
    "one_pass": 76,
    "release": 44.8
   },
   {
    "n": 100,
    "two_passes": 410.9,
    "levels": 525.5,
    "one_pass": 407,
    "release": 164.8
   },
   {
    "n": 1000,
    "two_passes": 4741,
    "levels": 5734.4,
    "one_pass": 4764.3,
    "release": 2431.9
   },
   {
    "n": 10000,
    "two_passes": 52700.4,
    "levels": 65061,
    "one_pass": 51226.8,
    "release": 26564.9
   }
  ],
  "deep": [
   {
    "n": 10,
    "two_passes": 312.3,
    "levels": 578.6,
    "one_pass": 264,
    "release": 201.2
   },
   {
    "n": 100,
    "two_passes": 3793.4,
    "levels": 3856.4,
    "one_pass": 3129.3,
    "release": 2754.1
   },
   {
    "n": 1000,
    "two_passes": 39301.7,
    "levels": 36733.9,
    "one_pass": 34011.9,
    "release": 27846.9
   },
   {
    "n": 10000,
    "two_passes": 440872.3,
    "levels": 521290.8,
    "one_pass": 343658.1,
    "release": 276631.2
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
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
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
     "Default",
     "default.html"
    ],
    [
     "enum",
     "enum.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
