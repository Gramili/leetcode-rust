// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flipped_copy": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Novo stablo u kome su kod svakog čvora zamenjene strane.\n    fn flipped(tree: &Tree) -> Tree {\n        // Upitnik vraća None za prazno mesto: ogledalo praznog je prazno.\n        let node = tree.as_ref()?.borrow();\n        let mut copy = TreeNode::new(node.val);\n        // Strane se menjaju, a svaki deo se i sam okrene.\n        copy.left = flipped(&node.right);\n        copy.right = flipped(&node.left);\n        Some(Rc::new(RefCell::new(copy)))\n    }\n\n    // Poređenje prolazi kroz oba stabla: i oblik i vrednosti.\n    flipped(&root) == root\n}\n",
  "level_by_level": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Jedan nivo, sleva nadesno. U njemu su i prazna mesta.\n    let mut level: Vec<Tree> = vec![root];\n    while !level.is_empty() {\n        // Prazno mesto postaje None, pa se vidi kao i svaka vrednost.\n        let values: Vec<Option<i32>> = level\n            .iter()\n            .map(|spot| spot.as_ref().map(|node| node.borrow().val))\n            .collect();\n        // Isti red, pročitan s kraja na početak.\n        if !values.iter().eq(values.iter().rev()) {\n            return false;\n        }\n\n        // Sledeći nivo: levo i desno mesto svakog čvora. flatten preskače\n        // prazna mesta, jer ona nemaju decu.\n        let children = |node: &Rc<RefCell<TreeNode>>| {\n            let node = node.borrow();\n            [node.left.clone(), node.right.clone()]\n        };\n        level = level.iter().flatten().flat_map(children).collect();\n    }\n    true\n}\n",
  "pair_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Prazno stablo nema šta da naruši.\n    let Some(root) = root else {\n        return true;\n    };\n    // Koren je sam sebi par, pa se kreće od njegove dece.\n    let root = root.borrow();\n    let mut pairs = vec![(root.left.clone(), root.right.clone())];\n\n    while let Some(pair) = pairs.pop() {\n        match pair {\n            // Oba mesta su prazna, pa iza njih nema ničega.\n            (None, None) => {}\n            (Some(a), Some(b)) => {\n                let (a, b) = (a.borrow(), b.borrow());\n                if a.val != b.val {\n                    return false;\n                }\n                // Unutrašnja deca gledaju jedno u drugo, a spoljašnja su\n                // najdalje od ose. Spoljašnji par ide na vrh.\n                pairs.push((a.right.clone(), b.left.clone()));\n                pairs.push((a.left.clone(), b.right.clone()));\n            }\n            // Čvor postoji samo sa jedne strane ose.\n            _ => return false,\n        }\n    }\n\n    // Nijedan par nije bio različit.\n    true\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Da li je b slika stabla a u ogledalu?\n    fn mirror(a: &Tree, b: &Tree) -> bool {\n        match (a, b) {\n            // Dva prazna mesta se poklapaju.\n            (None, None) => true,\n            (Some(a), Some(b)) => {\n                let (a, b) = (a.borrow(), b.borrow());\n                // && staje na prvoj razlici, pa se ostatak ne obilazi.\n                a.val == b.val\n                    // Ukršteno: spoljašnje dete sa spoljašnjim...\n                    && mirror(&a.left, &b.right)\n                    // ...a unutrašnje sa unutrašnjim.\n                    && mirror(&a.right, &b.left)\n            }\n            // Čvor postoji samo sa jedne strane ose.\n            _ => false,\n        }\n    }\n\n    let Some(root) = root else {\n        return true;\n    };\n    // Koren leži na osi, pa se porede samo njegova leva i desna strana.\n    let root = root.borrow();\n    mirror(&root.left, &root.right)\n}\n"
 },
 "bench": {
  "symmetric": [
   {
    "n": 3,
    "flipped_copy": 116.5,
    "level_by_level": 244.8,
    "pair_stack": 96.9,
    "recursive": 21.8
   },
   {
    "n": 11,
    "flipped_copy": 467.4,
    "level_by_level": 657.4,
    "pair_stack": 187,
    "recursive": 80.4
   },
   {
    "n": 31,
    "flipped_copy": 1941.2,
    "level_by_level": 2440.6,
    "pair_stack": 458.6,
    "recursive": 306.9
   },
   {
    "n": 101,
    "flipped_copy": 6375.2,
    "level_by_level": 7744.4,
    "pair_stack": 1198.9,
    "recursive": 970.6
   },
   {
    "n": 301,
    "flipped_copy": 19337.7,
    "level_by_level": 20982.6,
    "pair_stack": 3306.9,
    "recursive": 2887
   },
   {
    "n": 999,
    "flipped_copy": 66055.6,
    "level_by_level": 62613.9,
    "pair_stack": 10266.9,
    "recursive": 9602
   },
   {
    "n": 9999,
    "flipped_copy": 771638.7,
    "level_by_level": 572670.8,
    "pair_stack": 106297.4,
    "recursive": 96458.8
   }
  ],
  "differ": [
   {
    "n": 3,
    "flipped_copy": 108.5,
    "level_by_level": 124.2,
    "pair_stack": 39.2,
    "recursive": 16.5
   },
   {
    "n": 11,
    "flipped_copy": 475.5,
    "level_by_level": 331.9,
    "pair_stack": 129,
    "recursive": 56.7
   },
   {
    "n": 31,
    "flipped_copy": 1643.6,
    "level_by_level": 1048.2,
    "pair_stack": 316.3,
    "recursive": 172.1
   },
   {
    "n": 101,
    "flipped_copy": 5473.9,
    "level_by_level": 3278.9,
    "pair_stack": 761,
    "recursive": 520
   },
   {
    "n": 301,
    "flipped_copy": 16614.4,
    "level_by_level": 8991.1,
    "pair_stack": 1840,
    "recursive": 1491.7
   },
   {
    "n": 999,
    "flipped_copy": 57237.5,
    "level_by_level": 28275.5,
    "pair_stack": 5923.8,
    "recursive": 4994.7
   },
   {
    "n": 9999,
    "flipped_copy": 661965.4,
    "level_by_level": 273122,
    "pair_stack": 56135.7,
    "recursive": 47939.3
   }
  ],
  "chain": [
   {
    "n": 3,
    "flipped_copy": 117.2,
    "level_by_level": 238.8,
    "pair_stack": 92,
    "recursive": 22.9
   },
   {
    "n": 11,
    "flipped_copy": 457.8,
    "level_by_level": 666.7,
    "pair_stack": 194.1,
    "recursive": 79.2
   },
   {
    "n": 31,
    "flipped_copy": 1728.9,
    "level_by_level": 1724.7,
    "pair_stack": 490.1,
    "recursive": 275.4
   },
   {
    "n": 101,
    "flipped_copy": 6907.4,
    "level_by_level": 5385.8,
    "pair_stack": 1160.3,
    "recursive": 950
   },
   {
    "n": 301,
    "flipped_copy": 22606.7,
    "level_by_level": 15457.8,
    "pair_stack": 2846.7,
    "recursive": 2776.6
   },
   {
    "n": 999,
    "flipped_copy": 81133.7,
    "level_by_level": 51154.3,
    "pair_stack": 8917.1,
    "recursive": 9520.9
   },
   {
    "n": 9999,
    "flipped_copy": 943433,
    "level_by_level": 510207.6,
    "pair_stack": 100111.2,
    "recursive": 101470.3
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
     "Binary tree",
     "binarno-stablo.html"
    ],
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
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
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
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
     "rev",
     "rev.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
