// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Koliko detetov niz vredi roditelju: ceo, ili ništa.\n    fn useful(spot: &Tree, parent: i32, best: &mut i32) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        let left = useful(&node.left, node.val, best);\n        let right = useful(&node.right, node.val, best);\n        // Niz ide samo naniže, pa se bira jedna strana, a ne zbir obe.\n        let here = 1 + left.max(right);\n        // Upisuje se uvek, i kad roditelj neće moći da nastavi.\n        *best = here.max(*best);\n        if node.val == parent + 1 { here } else { 0 }\n    }\n\n    let mut best = 0;\n    // Koren nema roditelja, a njegov odgovor se ionako ne koristi.\n    useful(&root, 0, &mut best);\n    best\n}\n",
  "from_every_node": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Dužina najdužeg niza koji počinje baš ovde, baš tom vrednošću.\n    fn run(spot: &Tree, wanted: i32) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        if node.val != wanted {\n            return 0;\n        }\n        1 + run(&node.left, wanted + 1).max(run(&node.right, wanted + 1))\n    }\n\n    /// Najbolji početak u celom podstablu.\n    fn best(spot: &Tree) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        // Kreće se i odavde, i od svakog potomka, bez obzira na to da li\n        // je taj potomak već bio usred nekog niza.\n        run(spot, node.val)\n            .max(best(&node.left))\n            .max(best(&node.right))\n    }\n\n    best(&root)\n}\n",
  "own_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    let mut best = 0;\n    // Desna deca koja čekaju. Uz svako stoji vrednost kojom bi nastavilo\n    // niz svog roditelja, i dužina tog niza.\n    let mut stack = Vec::new();\n    // Koren ne nastavlja ničiji niz: posle dužine 0 je u oba slučaja 1.\n    let mut spot = root.map(|node| (node, 0, 0));\n    while let Some((node, wanted, length)) = spot {\n        let node = node.borrow();\n        let length = if node.val == wanted { length + 1 } else { 1 };\n        best = best.max(length);\n        let next = node.val + 1;\n        spot = match (&node.left, &node.right) {\n            // Tek kad ima oba deteta, jedno mora da sačeka.\n            (Some(left), Some(right)) => {\n                stack.push((right.clone(), next, length));\n                Some((left.clone(), next, length))\n            }\n            (Some(only), None) | (None, Some(only)) => {\n                let only = only.clone();\n                Some((only, next, length))\n            }\n            // List: nastavlja se od poslednjeg skretanja.\n            (None, None) => stack.pop(),\n        };\n    }\n    best\n}\n",
  "top_down": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// `length` je dužina niza koji se završava kod roditelja.\n    fn walk(spot: &Tree, parent: i32, length: i32, best: &mut i32) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        // Ili nastavlja roditeljev niz, ili počinje svoj.\n        let length = if node.val == parent + 1 {\n            length + 1\n        } else {\n            1\n        };\n        *best = length.max(*best);\n        walk(&node.left, node.val, length, best);\n        walk(&node.right, node.val, length, best);\n    }\n\n    let mut best = 0;\n    // Dužina 0: šta god da piše u korenu, njegov niz ima dužinu 1.\n    walk(&root, 0, 0, &mut best);\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "from_every_node": 183.8,
    "bottom_up": 121.6,
    "top_down": 106.4,
    "own_stack": 118.8
   },
   {
    "n": 100,
    "from_every_node": 1846.9,
    "bottom_up": 1306.4,
    "top_down": 1129.3,
    "own_stack": 1117.8
   },
   {
    "n": 1000,
    "from_every_node": 18286.3,
    "bottom_up": 13174.3,
    "top_down": 11618.6,
    "own_stack": 10541.8
   },
   {
    "n": 10000,
    "from_every_node": 186299.5,
    "bottom_up": 131590.3,
    "top_down": 114934.5,
    "own_stack": 102822.3
   },
   {
    "n": 30000,
    "from_every_node": 551712.2,
    "bottom_up": 398844.1,
    "top_down": 343541.2,
    "own_stack": 311438.2
   }
  ],
  "runs": [
   {
    "n": 10,
    "from_every_node": 340.1,
    "bottom_up": 118.5,
    "top_down": 104.3,
    "own_stack": 119.9
   },
   {
    "n": 100,
    "from_every_node": 5267.7,
    "bottom_up": 1324.7,
    "top_down": 1158.5,
    "own_stack": 1140.1
   },
   {
    "n": 1000,
    "from_every_node": 65209,
    "bottom_up": 13186.1,
    "top_down": 11328.9,
    "own_stack": 10435.7
   },
   {
    "n": 10000,
    "from_every_node": 763195.2,
    "bottom_up": 133339.7,
    "top_down": 115390.8,
    "own_stack": 103594.7
   },
   {
    "n": 30000,
    "from_every_node": 2493247.2,
    "bottom_up": 396145.4,
    "top_down": 346614.2,
    "own_stack": 307139.1
   }
  ],
  "rising": [
   {
    "n": 10,
    "from_every_node": 419.6,
    "bottom_up": 113,
    "top_down": 101.5,
    "own_stack": 89.2
   },
   {
    "n": 100,
    "from_every_node": 37082.5,
    "bottom_up": 1373.4,
    "top_down": 1171.2,
    "own_stack": 830.3
   },
   {
    "n": 1000,
    "from_every_node": 3993382.4,
    "bottom_up": 13657.4,
    "top_down": 11573.9,
    "own_stack": 7629.6
   },
   {
    "n": 10000,
    "from_every_node": null,
    "bottom_up": 149045.9,
    "top_down": 123201.8,
    "own_stack": 72544.6
   },
   {
    "n": 30000,
    "from_every_node": null,
    "bottom_up": 462239.4,
    "top_down": 379524,
    "own_stack": 228636.5
   }
  ],
  "chain": [
   {
    "n": 10,
    "from_every_node": 171.1,
    "bottom_up": 111.1,
    "top_down": 100.7,
    "own_stack": 88.4
   },
   {
    "n": 100,
    "from_every_node": 1959.5,
    "bottom_up": 1364.5,
    "top_down": 1186.5,
    "own_stack": 830.9
   },
   {
    "n": 1000,
    "from_every_node": 19173.3,
    "bottom_up": 13702.8,
    "top_down": 11548.2,
    "own_stack": 8091.5
   },
   {
    "n": 10000,
    "from_every_node": 193970,
    "bottom_up": 150125.5,
    "top_down": 125423.6,
    "own_stack": 72631.4
   },
   {
    "n": 30000,
    "from_every_node": 581316.6,
    "bottom_up": 465568.3,
    "top_down": 380496.6,
    "own_stack": 219212.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary tree",
     "binarno-stablo.html"
    ],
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
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree traversal",
     "obilazak-stabla.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Stack",
     "stek.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "let else",
     "let-else.html"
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
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
