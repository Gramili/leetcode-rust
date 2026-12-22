// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "descend": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_successor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Od p treba samo vrednost.\n    let wanted = p?.borrow().val;\n    let mut best = None;\n    let mut spot = root;\n    while let Some(node) = spot {\n        if node.borrow().val > wanted {\n            // Kandidat. Bolji, dakle manji, može da bude samo levo.\n            spot = node.borrow().left.clone();\n            best = Some(node);\n        } else {\n            // Ovaj i svi levo od njega nisu veći od tražene.\n            spot = node.borrow().right.clone();\n        }\n    }\n    best\n}\n",
  "in_order": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_successor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    let p = p?;\n    // Čvorovi od kojih se otišlo levo, a još nisu na redu.\n    let mut stack = Vec::new();\n    let mut spot = root;\n    let mut found = false;\n    loop {\n        while let Some(node) = spot {\n            spot = node.borrow().left.clone();\n            stack.push(node);\n        }\n        // Prazan stek je kraj obilaska: posle p nema nikoga.\n        let node = stack.pop()?;\n        if found {\n            // Prethodni je bio p, pa je ovaj odgovor.\n            return Some(node);\n        }\n        // Isti čvor, a ne samo ista vrednost.\n        found = Rc::ptr_eq(&node, &p);\n        spot = node.borrow().right.clone();\n    }\n}\n",
  "two_cases": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_successor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    let p = p?;\n    let below = p.borrow().right.clone();\n    if let Some(mut node) = below {\n        // Najmanji u desnom podstablu. Koren nije ni potreban.\n        loop {\n            let left = node.borrow().left.clone();\n            match left {\n                Some(smaller) => node = smaller,\n                None => return Some(node),\n            }\n        }\n    }\n    // Inače: poslednji predak kome je p u levom podstablu.\n    let wanted = p.borrow().val;\n    let mut above = None;\n    let mut spot = root;\n    while let Some(node) = spot {\n        if wanted < node.borrow().val {\n            spot = node.borrow().left.clone();\n            above = Some(node);\n        } else {\n            // Manji od p, ili sam p. Desno od p nema ničega, pa je to kraj.\n            spot = node.borrow().right.clone();\n        }\n    }\n    above\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "in_order": 78.5,
    "descend": 30.2,
    "two_cases": 30
   },
   {
    "n": 100,
    "in_order": 433.4,
    "descend": 53.9,
    "two_cases": 41.4
   },
   {
    "n": 1000,
    "in_order": 3885.3,
    "descend": 80.8,
    "two_cases": 45.3
   },
   {
    "n": 10000,
    "in_order": 60491.5,
    "descend": 112.9,
    "two_cases": 63.6
   }
  ],
  "no_right": [
   {
    "n": 10,
    "in_order": 75.6,
    "descend": 28,
    "two_cases": 28.4
   },
   {
    "n": 100,
    "in_order": 435.4,
    "descend": 51.5,
    "two_cases": 51
   },
   {
    "n": 1000,
    "in_order": 3891.5,
    "descend": 82.4,
    "two_cases": 80.7
   },
   {
    "n": 10000,
    "in_order": 69256.1,
    "descend": 111.7,
    "two_cases": 117.6
   }
  ],
  "first": [
   {
    "n": 10,
    "in_order": 49,
    "descend": 20.6,
    "two_cases": 24.4
   },
   {
    "n": 100,
    "in_order": 115.8,
    "descend": 36.2,
    "two_cases": 34.6
   },
   {
    "n": 1000,
    "in_order": 206.8,
    "descend": 48.5,
    "two_cases": 50.3
   },
   {
    "n": 10000,
    "in_order": 301.6,
    "descend": 93.4,
    "two_cases": 94.6
   }
  ],
  "chain": [
   {
    "n": 10,
    "in_order": 197.8,
    "descend": 43.1,
    "two_cases": 35.7
   },
   {
    "n": 100,
    "in_order": 788.5,
    "descend": 276.3,
    "two_cases": 206.5
   },
   {
    "n": 1000,
    "in_order": 7770.7,
    "descend": 2585.9,
    "two_cases": 2753.1
   },
   {
    "n": 10000,
    "in_order": 156053.6,
    "descend": 64471.2,
    "two_cases": 64284.4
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
     "Tree successor",
     "sledbenik-u-stablu.html"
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
     "Binary search tree",
     "binarno-stablo-pretrage.html"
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
     "if let",
     "if-let.html"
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
