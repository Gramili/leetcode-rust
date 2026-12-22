// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "mirrored_copy": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n    fn mirrored(node: &Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n        // Upitnik: odraz praznog mesta je prazno mesto.\n        let node = node.as_ref()?.borrow();\n        let copy = TreeNode {\n            val: node.val,\n            // Ništa se ne zamenjuje. Strane se ukrste već pri upisu, pa\n            // novi čvor nijednog trenutka nema decu na pogrešnoj strani.\n            left: mirrored(&node.right),\n            right: mirrored(&node.left),\n        };\n        Some(Rc::new(RefCell::new(copy)))\n    }\n    mirrored(&root)\n}\n",
  "swap_recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n    fn invert(node: &Rc<RefCell<TreeNode>>) {\n        // Jedna dozvola za upis u ceo čvor. Iz nje se onda vade dve veze\n        // odjednom, što kroz sam RefMut ne bi prošlo.\n        let node = &mut *node.borrow_mut();\n        // Premeštaju se samo dve veze; podstabla ostaju gde jesu.\n        std::mem::swap(&mut node.left, &mut node.right);\n        // Svako dete tačno jednom. Posle zamene je svejedno koje je prvo.\n        if let Some(left) = &node.left {\n            invert(left);\n        }\n        if let Some(right) = &node.right {\n            invert(right);\n        }\n    }\n    if let Some(root) = &root {\n        invert(root);\n    }\n    // Koren je isti čvor kao na početku, samo su mu deca na drugoj strani.\n    root\n}\n",
  "swap_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n    // U spisku su samo čvorovi koji postoje, i svaki uđe tačno jednom.\n    let mut waiting: Vec<Rc<RefCell<TreeNode>>> = root.iter().cloned().collect();\n    while let Some(node) = waiting.pop() {\n        let node = &mut *node.borrow_mut();\n        std::mem::swap(&mut node.left, &mut node.right);\n        // Pravi se još jedan vlasnik svakog deteta, a ne kopija podstabla.\n        // Zato čvor može da se pusti pre nego što deca dođu na red.\n        waiting.extend(node.left.clone());\n        waiting.extend(node.right.clone());\n    }\n    root\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "swap_recursive": 88,
    "swap_stack": 188,
    "mirrored_copy": 422.9
   },
   {
    "n": 30,
    "swap_recursive": 277.3,
    "swap_stack": 462.1,
    "mirrored_copy": 1549.2
   },
   {
    "n": 100,
    "swap_recursive": 969.6,
    "swap_stack": 1344.7,
    "mirrored_copy": 5455.8
   },
   {
    "n": 1000,
    "swap_recursive": 9109.5,
    "swap_stack": 12608.8,
    "mirrored_copy": 54595.1
   },
   {
    "n": 10000,
    "swap_recursive": 87658.2,
    "swap_stack": 116075.3,
    "mirrored_copy": 373786.5
   }
  ],
  "full": [
   {
    "n": 10,
    "swap_recursive": 62.2,
    "swap_stack": 153,
    "mirrored_copy": 374.5
   },
   {
    "n": 30,
    "swap_recursive": 181.1,
    "swap_stack": 373.6,
    "mirrored_copy": 1389.2
   },
   {
    "n": 100,
    "swap_recursive": 603.6,
    "swap_stack": 906.5,
    "mirrored_copy": 4927.1
   },
   {
    "n": 1000,
    "swap_recursive": 5643.8,
    "swap_stack": 7706.9,
    "mirrored_copy": 31503.7
   },
   {
    "n": 10000,
    "swap_recursive": 56669.6,
    "swap_stack": 77687.7,
    "mirrored_copy": 316561.2
   }
  ],
  "chain": [
   {
    "n": 10,
    "swap_recursive": 69.7,
    "swap_stack": 94.3,
    "mirrored_copy": 378.6
   },
   {
    "n": 30,
    "swap_recursive": 257.1,
    "swap_stack": 266,
    "mirrored_copy": 1593.7
   },
   {
    "n": 100,
    "swap_recursive": 812.7,
    "swap_stack": 699.5,
    "mirrored_copy": 5838.2
   },
   {
    "n": 1000,
    "swap_recursive": 8158.8,
    "swap_stack": 6991.7,
    "mirrored_copy": 59874.9
   },
   {
    "n": 10000,
    "swap_recursive": 98046.1,
    "swap_stack": 70847.3,
    "mirrored_copy": 525530.2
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
     "In-place modification",
     "izmena-u-mestu.html"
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
     "extend",
     "extend.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
