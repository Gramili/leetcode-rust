// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    /// Visina podstabla, ili None ako u njemu neki čvor nije uravnotežen.\n    fn height(spot: &Option<Rc<RefCell<TreeNode>>>) -> Option<i32> {\n        // Prazno mesto je uravnoteženo, i visina mu je nula.\n        let Some(node) = spot else {\n            return Some(0);\n        };\n        let node = node.borrow();\n        // Upitnik prosleđuje None naviše. Ako levo nije u redu, desno se\n        // ni ne gleda.\n        let left = height(&node.left)?;\n        let right = height(&node.right)?;\n        if left.abs_diff(right) > 1 {\n            return None;\n        }\n        // Roditelj dobija gotovu visinu i ne mora da silazi ponovo.\n        Some(1 + left.max(right))\n    }\n\n    // Sama visina nije potrebna, nego samo to da postoji.\n    height(&root).is_some()\n}\n",
  "reverse_levels": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Svi čvorovi po nivoima, i uz svakog mesto roditelja na spisku i\n    // strana na kojoj visi. Koren roditelja nema, pa stoji (0, 0).\n    let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut parents = vec![(0, 0)];\n    let mut at = 0;\n    while at < order.len() {\n        // Spisak raste dok se čita, pa se čvor uzima kao posebna veza.\n        let node = order[at].clone();\n        let node = node.borrow();\n        for (side, child) in [&node.left, &node.right].into_iter().enumerate() {\n            if let Some(child) = child {\n                order.push(child.clone());\n                parents.push((at, side));\n            }\n        }\n        at += 1;\n    }\n\n    // Visine levog i desnog podstabla svakog čvora; prazno ostaje 0.\n    let mut heights = vec![[0_i32, 0]; order.len()];\n    // Dete je na spisku uvek iza roditelja. Zato su u čitanju od kraja\n    // obe visine upisane pre nego što čvor dođe na red.\n    for at in (0..order.len()).rev() {\n        let [left, right] = heights[at];\n        if left.abs_diff(right) > 1 {\n            return false;\n        }\n        let (parent, side) = parents[at];\n        // Koren upisuje u sopstveni red, ali tada je sve već pročitano.\n        heights[parent][side] = 1 + left.max(right);\n    }\n    true\n}\n",
  "top_down": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Broj nivoa; prolazi kroz celo podstablo svaki put kad se pozove.\n    fn height(spot: &Tree) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        1 + height(&node.left).max(height(&node.right))\n    }\n\n    fn balanced(spot: &Tree) -> bool {\n        // Prazno podstablo je uravnoteženo.\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        // Prvo ovaj čvor, pa tek onda deca. Ona će iste visine da mere\n        // ponovo, jer ih niko nije zapamtio.\n        height(&node.left).abs_diff(height(&node.right)) <= 1\n            && balanced(&node.left)\n            && balanced(&node.right)\n    }\n\n    balanced(&root)\n}\n"
 },
 "bench": {
  "balanced": [
   {
    "n": 10,
    "top_down": 279.3,
    "reverse_levels": 569.9,
    "bottom_up": 110.1
   },
   {
    "n": 100,
    "top_down": 5259.7,
    "reverse_levels": 2595,
    "bottom_up": 1172.9
   },
   {
    "n": 1000,
    "top_down": 64303.7,
    "reverse_levels": 16580.5,
    "bottom_up": 9506.5
   },
   {
    "n": 5000,
    "top_down": 517653.9,
    "reverse_levels": 162598.1,
    "bottom_up": 69632.2
   }
  ],
  "late": [
   {
    "n": 10,
    "top_down": 162.2,
    "reverse_levels": 577,
    "bottom_up": 51.8
   },
   {
    "n": 100,
    "top_down": 4263.1,
    "reverse_levels": 2273.2,
    "bottom_up": 166.4
   },
   {
    "n": 1000,
    "top_down": 146584.6,
    "reverse_levels": 16554.3,
    "bottom_up": 532.5
   },
   {
    "n": 5000,
    "top_down": 2170903,
    "reverse_levels": 145753.6,
    "bottom_up": 1264
   }
  ],
  "random": [
   {
    "n": 10,
    "top_down": 171,
    "reverse_levels": 744.7,
    "bottom_up": 106
   },
   {
    "n": 100,
    "top_down": 1728.1,
    "reverse_levels": 2647.1,
    "bottom_up": 222.6
   },
   {
    "n": 1000,
    "top_down": 17534.2,
    "reverse_levels": 18801.2,
    "bottom_up": 324.4
   },
   {
    "n": 5000,
    "top_down": 89486.7,
    "reverse_levels": 165973.6,
    "bottom_up": 517
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "abs_diff",
     "abs-diff.html"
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
    ]
   ]
  ]
 ]
};
