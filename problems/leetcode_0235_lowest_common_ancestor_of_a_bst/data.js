// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "any_tree": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Vraća p ili q ako je ispod samo jedan, a odgovor ako su oba.\n    fn find(spot: &Tree, p: i32, q: i32) -> Tree {\n        let node = spot.as_ref()?;\n        let inner = node.borrow();\n        if inner.val == p || inner.val == q {\n            return Some(Rc::clone(node));\n        }\n        // Vrednost ne govori ništa o strani, pa se pitaju obe.\n        match (find(&inner.left, p, q), find(&inner.right, p, q)) {\n            (Some(_), Some(_)) => Some(Rc::clone(node)),\n            (found, None) | (None, found) => found,\n        }\n    }\n\n    find(&root, p?.borrow().val, q?.borrow().val)\n}\n",
  "two_paths": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Obična pretraga za jednu vrednost, koja usput zapiše svaki čvor.\n    fn path_to(root: &Tree, wanted: i32) -> Vec<Rc<RefCell<TreeNode>>> {\n        let mut path = Vec::new();\n        let mut spot = root.clone();\n        while let Some(node) = spot {\n            let val = node.borrow().val;\n            spot = if wanted < val {\n                node.borrow().left.clone()\n            } else if wanted > val {\n                node.borrow().right.clone()\n            } else {\n                // I sam traženi čvor ide u put: predak je samom sebi.\n                None\n            };\n            path.push(node);\n        }\n        path\n    }\n\n    let to_p = path_to(&root, p?.borrow().val);\n    let to_q = path_to(&root, q?.borrow().val);\n    // Putevi kreću iz istog korena. Dok su isti, predak je zajednički, a\n    // kad se jednom razdvoje, više se ne sastaju.\n    to_p.into_iter()\n        .zip(to_q)\n        .take_while(|(a, b)| Rc::ptr_eq(a, b))\n        .last()\n        .map(|(shared, _)| shared)\n}\n",
  "walk_down": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Od p i q su potrebne samo vrednosti: poredak sve ostalo već zna.\n    let (p, q) = (p?.borrow().val, q?.borrow().val);\n    let mut node = root?;\n    loop {\n        let val = node.borrow().val;\n        let next = if p < val && q < val {\n            // Oba su manja, dakle oba su u levom podstablu.\n            node.borrow().left.clone()\n        } else if p > val && q > val {\n            // Oba su veća, dakle oba su u desnom podstablu.\n            node.borrow().right.clone()\n        } else {\n            // Nisu na istoj strani, ili je jedan od njih baš ovaj čvor.\n            return Some(node);\n        };\n        // Stari čvor se ovde otpušta; ništa iza nas se ne pamti.\n        node = next?;\n    }\n}\n"
 },
 "bench": {
  "apart": [
   {
    "n": 10,
    "walk_down": 11.8,
    "two_paths": 139.3,
    "any_tree": 86.1
   },
   {
    "n": 100,
    "walk_down": 12.4,
    "two_paths": 326.7,
    "any_tree": 806.4
   },
   {
    "n": 1000,
    "walk_down": 12.6,
    "two_paths": 560.4,
    "any_tree": 9041.8
   },
   {
    "n": 10000,
    "walk_down": 16,
    "two_paths": 721.2,
    "any_tree": 155783.8
   },
   {
    "n": 100000,
    "walk_down": 21,
    "two_paths": 997.6,
    "any_tree": 2890055.2
   }
  ],
  "deep": [
   {
    "n": 10,
    "walk_down": 18,
    "two_paths": 121.9,
    "any_tree": 77.9
   },
   {
    "n": 100,
    "walk_down": 37.7,
    "two_paths": 324.8,
    "any_tree": 950.2
   },
   {
    "n": 1000,
    "walk_down": 69.1,
    "two_paths": 611.5,
    "any_tree": 9462.5
   },
   {
    "n": 10000,
    "walk_down": 127.3,
    "two_paths": 694.9,
    "any_tree": 152639.7
   },
   {
    "n": 100000,
    "walk_down": 257.4,
    "two_paths": 880.1,
    "any_tree": 2626722.3
   }
  ],
  "under": [
   {
    "n": 10,
    "walk_down": 23.6,
    "two_paths": 134.2,
    "any_tree": 73.9
   },
   {
    "n": 100,
    "walk_down": 35.1,
    "two_paths": 314.1,
    "any_tree": 780.8
   },
   {
    "n": 1000,
    "walk_down": 57,
    "two_paths": 632.5,
    "any_tree": 9239.9
   },
   {
    "n": 10000,
    "walk_down": 111.7,
    "two_paths": 691.9,
    "any_tree": 156584.1
   },
   {
    "n": 100000,
    "walk_down": 224,
    "two_paths": 924.4,
    "any_tree": 2452700.4
   }
  ],
  "chain": [
   {
    "n": 10,
    "walk_down": 28.5,
    "two_paths": 317.3,
    "any_tree": 45.4
   },
   {
    "n": 100,
    "walk_down": 130.3,
    "two_paths": 1239.4,
    "any_tree": 290
   },
   {
    "n": 1000,
    "walk_down": 1492.7,
    "two_paths": 9026.5,
    "any_tree": 3063.3
   },
   {
    "n": 10000,
    "walk_down": 46090,
    "two_paths": 177185.6,
    "any_tree": 69549.4
   },
   {
    "n": 100000,
    "walk_down": 911930.9,
    "two_paths": 3533857.7,
    "any_tree": 1478334.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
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
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
