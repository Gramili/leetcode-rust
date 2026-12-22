// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Da li svi čvorovi ovde imaju baš vrednost roditelja? Usput broji.\n    fn matches_parent(spot: &Tree, parent: i32, count: &mut i32) -> bool {\n        // Prazno mesto nikome ne smeta.\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        // Oba poziva moraju da se izvrše, i kad je prvi odgovor loš: desno\n        // može da bude onih koje treba izbrojati. Zato dve promenljive.\n        let left = matches_parent(&node.left, node.val, count);\n        let right = matches_parent(&node.right, node.val, count);\n        if left && right {\n            *count += 1;\n            // Ovde je sve isto. Roditelja zanima da li je i kao kod njega.\n            return node.val == parent;\n        }\n        false\n    }\n\n    let mut count = 0;\n    // Koren nema roditelja. Zadata nula ne utiče na broj, samo na odgovor\n    // koji se ovde ne koristi.\n    matches_parent(&root, 0, &mut count);\n    count\n}\n",
  "reverse_levels": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Čvor i mesto njegovog roditelja na spisku. Koren upisuje sebe.\n    let mut order: Vec<(Rc<RefCell<TreeNode>>, usize)> = Vec::new();\n    if let Some(root) = root {\n        order.push((root, 0));\n    }\n    let mut at = 0;\n    while at < order.len() {\n        // Spisak raste dok se čita, pa se čvor uzima kao posebna veza.\n        let node = order[at].0.clone();\n        let node = node.borrow();\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            order.push((child.clone(), at));\n        }\n        at += 1;\n    }\n\n    // Dok se ne dokaže suprotno, svako podstablo je jednobojno.\n    let mut uniform = vec![true; order.len()];\n    let mut count = 0;\n    // Dete je uvek iza roditelja, pa u čitanju od kraja dolazi pre njega.\n    for (at, (node, parent)) in order.iter().enumerate().rev() {\n        if uniform[at] {\n            count += 1;\n        }\n        // Roditelja kvari dete koje nije u redu, i dete druge vrednosti.\n        let same = node.borrow().val == order[*parent].0.borrow().val;\n        if !uniform[at] || !same {\n            uniform[*parent] = false;\n        }\n    }\n    count\n}\n",
  "top_down": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Da li je svaki čvor ovog podstabla jednak zadatoj vrednosti?\n    fn all_equal(spot: &Tree, val: i32) -> bool {\n        // U praznom podstablu nema čvora koji bi bio drugačiji.\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        if node.val != val {\n            return false;\n        }\n        // Ovde && sme da stane na prvoj razlici: ništa se ne broji.\n        all_equal(&node.left, val) && all_equal(&node.right, val)\n    }\n\n    fn count(spot: &Tree) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        let below = count(&node.left) + count(&node.right);\n        // Deca su sve ovo već pregledala, ali su vratila samo broj.\n        if all_equal(spot, node.val) {\n            below + 1\n        } else {\n            below\n        }\n    }\n\n    count(&root)\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 10,
    "top_down": 402.8,
    "reverse_levels": 265.1,
    "bottom_up": 132.4
   },
   {
    "n": 100,
    "top_down": 7121.5,
    "reverse_levels": 1651.7,
    "bottom_up": 1463.1
   },
   {
    "n": 300,
    "top_down": 25653.2,
    "reverse_levels": 4799.5,
    "bottom_up": 4358.4
   },
   {
    "n": 1000,
    "top_down": 104553.2,
    "reverse_levels": 16635.5,
    "bottom_up": 14274.7
   }
  ],
  "groups": [
   {
    "n": 10,
    "top_down": 344.4,
    "reverse_levels": 292.7,
    "bottom_up": 139.8
   },
   {
    "n": 100,
    "top_down": 4365.7,
    "reverse_levels": 1928.3,
    "bottom_up": 1474.9
   },
   {
    "n": 300,
    "top_down": 12682.3,
    "reverse_levels": 5697.1,
    "bottom_up": 4449.8
   },
   {
    "n": 1000,
    "top_down": 42410.3,
    "reverse_levels": 18710.9,
    "bottom_up": 14839.3
   }
  ],
  "random": [
   {
    "n": 10,
    "top_down": 182.2,
    "reverse_levels": 278.7,
    "bottom_up": 130.9
   },
   {
    "n": 100,
    "top_down": 1944.3,
    "reverse_levels": 1714.5,
    "bottom_up": 1392.2
   },
   {
    "n": 300,
    "top_down": 5872.9,
    "reverse_levels": 4893.9,
    "bottom_up": 4158
   },
   {
    "n": 1000,
    "top_down": 19522.2,
    "reverse_levels": 16200.9,
    "bottom_up": 14068.8
   }
  ],
  "chain": [
   {
    "n": 10,
    "top_down": 456.3,
    "reverse_levels": 303.6,
    "bottom_up": 121.6
   },
   {
    "n": 100,
    "top_down": 44309.4,
    "reverse_levels": 1565.2,
    "bottom_up": 1517.1
   },
   {
    "n": 300,
    "top_down": 391880,
    "reverse_levels": 4418.8,
    "bottom_up": 4466.4
   },
   {
    "n": 1000,
    "top_down": 4701411.4,
    "reverse_levels": 14226.9,
    "bottom_up": 15306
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
     "Level-order traversal",
     "obilazak-po-nivoima.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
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
    ]
   ]
  ]
 ]
};
