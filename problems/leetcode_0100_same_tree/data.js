// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "as_text": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\npub fn is_same_tree(\n    // Prazno stablo je None.\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Zapis: prvo čvor, pa levi deo, pa desni.\n    fn describe(tree: &Tree, out: &mut String) {\n        let Some(node) = tree else {\n            // Bez znaka za prazno mesto bi dete levo i dete desno dali\n            // isti tekst.\n            out.push('#');\n            return;\n        };\n        let node = node.borrow();\n        // Zarez odvaja brojeve: bez njega su 1 pa 12 isto što i 11 pa 2.\n        write!(out, \"{},\", node.val).unwrap();\n        describe(&node.left, out);\n        describe(&node.right, out);\n    }\n\n    // Oba zapisa se prave do kraja, čak i kad se stabla razlikuju u korenu.\n    let (mut first, mut second) = (String::new(), String::new());\n    describe(&p, &mut first);\n    describe(&q, &mut second);\n    first == second\n}\n",
  "level_by_level": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_same_tree(\n    // Prazno stablo je None.\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Vrednosti jednog nivoa; prazno mesto ostaje None i tako se vidi.\n    fn values(level: &[Tree]) -> Vec<Option<i32>> {\n        level\n            .iter()\n            .map(|spot| spot.as_ref().map(|node| node.borrow().val))\n            .collect()\n    }\n\n    /// Sledeći nivo: levo i desno mesto svakog čvora. flatten preskače\n    /// prazna mesta, jer ona nemaju decu.\n    fn below(level: &[Tree]) -> Vec<Tree> {\n        let children = |node: &Rc<RefCell<TreeNode>>| {\n            let node = node.borrow();\n            [node.left.clone(), node.right.clone()]\n        };\n        level.iter().flatten().flat_map(children).collect()\n    }\n\n    let (mut left, mut right) = (vec![p], vec![q]);\n    // Nivoi su uvek iste dužine, jer su im prethodnici bili jednaki.\n    while !left.is_empty() {\n        if values(&left) != values(&right) {\n            return false;\n        }\n        (left, right) = (below(&left), below(&right));\n    }\n    true\n}\n",
  "pair_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_same_tree(\n    // Prazno stablo je None.\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> bool {\n    // Par su dva mesta koja se u stablima nalaze na istom putu od korena.\n    let mut pairs = vec![(p, q)];\n\n    while let Some(pair) = pairs.pop() {\n        match pair {\n            // Oba mesta su prazna, pa iza njih nema ničega.\n            (None, None) => {}\n            (Some(p), Some(q)) => {\n                let (p, q) = (p.borrow(), q.borrow());\n                if p.val != q.val {\n                    return false;\n                }\n                // clone ne kopira čvor, nego pravi još jednu vezu ka njemu.\n                // Desni par ide prvi, da bi levi bio na vrhu.\n                pairs.push((p.right.clone(), q.right.clone()));\n                pairs.push((p.left.clone(), q.left.clone()));\n            }\n            // Čvor je samo na jednoj strani: oblik se razlikuje.\n            _ => return false,\n        }\n    }\n\n    // Nijedan par nije bio različit.\n    true\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_same_tree(\n    // Prazno stablo je None.\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Stabla se samo gledaju, pa pomoćnoj funkciji stižu kao reference.\n    fn same(p: &Tree, q: &Tree) -> bool {\n        match (p, q) {\n            // Dva prazna mesta su ista.\n            (None, None) => true,\n            (Some(p), Some(q)) => {\n                // borrow daje pogled u čvor. Dok pogled traje, niko ne sme\n                // da menja čvor, a ovde to niko ni ne pokušava.\n                let (p, q) = (p.borrow(), q.borrow());\n                // && staje na prvoj razlici, pa se ostatak ne obilazi.\n                p.val == q.val\n                    // Levo sa levim, a desno sa desnim.\n                    && same(&p.left, &q.left)\n                    && same(&p.right, &q.right)\n            }\n            // Čvor je samo na jednoj strani: oblik se razlikuje.\n            _ => false,\n        }\n    }\n\n    same(&p, &q)\n}\n"
 },
 "bench": {
  "same": [
   {
    "n": 1,
    "as_text": 223.1,
    "level_by_level": 297.6,
    "pair_stack": 93.4,
    "recursive": 22.3
   },
   {
    "n": 3,
    "as_text": 524.7,
    "level_by_level": 558.4,
    "pair_stack": 135.1,
    "recursive": 46.9
   },
   {
    "n": 10,
    "as_text": 1557.6,
    "level_by_level": 1641.9,
    "pair_stack": 326.6,
    "recursive": 188.1
   },
   {
    "n": 30,
    "as_text": 3818.1,
    "level_by_level": 5459.5,
    "pair_stack": 759.4,
    "recursive": 584.2
   },
   {
    "n": 100,
    "as_text": 11016.2,
    "level_by_level": 15436.9,
    "pair_stack": 2407.1,
    "recursive": 2020.8
   },
   {
    "n": 1000,
    "as_text": 104545.6,
    "level_by_level": 111578.8,
    "pair_stack": 22396.5,
    "recursive": 21125.4
   },
   {
    "n": 10000,
    "as_text": 1165007.6,
    "level_by_level": 1159881.4,
    "pair_stack": 249681,
    "recursive": 219179.1
   }
  ],
  "differ": [
   {
    "n": 1,
    "as_text": 164.6,
    "level_by_level": 99.2,
    "pair_stack": 36.9,
    "recursive": 16.4
   },
   {
    "n": 3,
    "as_text": 529.8,
    "level_by_level": 244.9,
    "pair_stack": 94.2,
    "recursive": 33.6
   },
   {
    "n": 10,
    "as_text": 1494.6,
    "level_by_level": 712.1,
    "pair_stack": 211.5,
    "recursive": 107.9
   },
   {
    "n": 30,
    "as_text": 3801.2,
    "level_by_level": 2336.1,
    "pair_stack": 486.2,
    "recursive": 313.4
   },
   {
    "n": 100,
    "as_text": 10973.1,
    "level_by_level": 6615.6,
    "pair_stack": 1267.6,
    "recursive": 1006.3
   },
   {
    "n": 1000,
    "as_text": 103317.5,
    "level_by_level": 51163.9,
    "pair_stack": 11428.4,
    "recursive": 11790.9
   },
   {
    "n": 10000,
    "as_text": 1128999.2,
    "level_by_level": 509655.9,
    "pair_stack": 125466.8,
    "recursive": 126294.8
   }
  ],
  "chain": [
   {
    "n": 1,
    "as_text": 164.8,
    "level_by_level": 276.6,
    "pair_stack": 89.4,
    "recursive": 22
   },
   {
    "n": 3,
    "as_text": 522.1,
    "level_by_level": 629.5,
    "pair_stack": 128.5,
    "recursive": 48.1
   },
   {
    "n": 10,
    "as_text": 1445.5,
    "level_by_level": 1840,
    "pair_stack": 342.8,
    "recursive": 163.3
   },
   {
    "n": 30,
    "as_text": 4153.7,
    "level_by_level": 4973.6,
    "pair_stack": 751.3,
    "recursive": 550.3
   },
   {
    "n": 100,
    "as_text": 11195.7,
    "level_by_level": 16016.1,
    "pair_stack": 2289.3,
    "recursive": 1977.9
   },
   {
    "n": 1000,
    "as_text": 106725.9,
    "level_by_level": 159738,
    "pair_stack": 20744.6,
    "recursive": 20570.1
   },
   {
    "n": 10000,
    "as_text": 1107894.2,
    "level_by_level": 1618856.2,
    "pair_stack": 219406.1,
    "recursive": 233199.1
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
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Canonical form",
     "kanonski-oblik.html"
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
    ],
    [
     "String",
     "string.html"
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
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "flat_map",
     "flat-map.html"
    ],
    [
     "format!",
     "format.html"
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
