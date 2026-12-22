// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "descend": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {\n    let mut best = (f64::INFINITY, i32::MAX);\n    let mut spot = root;\n    while let Some(node) = spot {\n        let node = node.borrow();\n        let val = f64::from(node.val);\n        let away = (val - target).abs();\n        // Kad su jednako daleko, bolja je manja vrednost.\n        if (away, node.val) < best {\n            best = (away, node.val);\n        }\n        // Na drugoj strani su sve vrednosti dalje od cilja nego ova.\n        spot = if target < val {\n            node.left.clone()\n        } else {\n            node.right.clone()\n        };\n    }\n    best.1\n}\n",
  "stop_after": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {\n    let mut stack = Vec::new();\n    let mut spot = root;\n    // Poslednja vrednost manja od cilja, ako je bilo ijedne.\n    let mut below = None;\n    loop {\n        // Levo dok može: tu su manje vrednosti, i one idu prve.\n        while let Some(node) = spot {\n            spot = node.borrow().left.clone();\n            stack.push(node);\n        }\n        let Some(node) = stack.pop() else {\n            // Sve su manje od cilja, pa je najbliža poslednja viđena.\n            return below.expect(\"stablo ima bar jedan čvor\");\n        };\n        let val = node.borrow().val;\n        if f64::from(val) >= target {\n            // Sve posle ove su još veće, dakle još dalje.\n            let after = f64::from(val) - target;\n            return match below {\n                Some(b) if target - f64::from(b) <= after => b,\n                _ => val,\n            };\n        }\n        below = Some(val);\n        spot = node.borrow().right.clone();\n    }\n}\n",
  "whole_tree": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Uz najbolju vrednost ide i njena udaljenost, da se ne računa opet.\n    fn look(tree: &Tree, target: f64, best: &mut (f64, i32)) {\n        let Some(node) = tree else { return };\n        let node = node.borrow();\n        let away = (f64::from(node.val) - target).abs();\n        // Kad su jednako daleko, bolja je manja vrednost.\n        if (away, node.val) < *best {\n            *best = (away, node.val);\n        }\n        // Sledeći bliži može da bude na bilo kojoj strani.\n        look(&node.left, target, best);\n        look(&node.right, target, best);\n    }\n\n    let mut best = (f64::INFINITY, i32::MAX);\n    look(&root, target, &mut best);\n    best.1\n}\n"
 },
 "bench": {
  "anywhere": [
   {
    "n": 10,
    "whole_tree": 77.8,
    "stop_after": 110.7,
    "descend": 28.7
   },
   {
    "n": 100,
    "whole_tree": 723.9,
    "stop_after": 446,
    "descend": 57.3
   },
   {
    "n": 1000,
    "whole_tree": 7894.8,
    "stop_after": 4046.7,
    "descend": 80.3
   },
   {
    "n": 10000,
    "whole_tree": 124156.6,
    "stop_after": 70486,
    "descend": 108.5
   }
  ],
  "low": [
   {
    "n": 10,
    "whole_tree": 68.9,
    "stop_after": 43.7,
    "descend": 24.5
   },
   {
    "n": 100,
    "whole_tree": 616.3,
    "stop_after": 116.3,
    "descend": 39.4
   },
   {
    "n": 1000,
    "whole_tree": 7351.6,
    "stop_after": 204.5,
    "descend": 55.2
   },
   {
    "n": 10000,
    "whole_tree": 122797.7,
    "stop_after": 260.6,
    "descend": 99.4
   }
  ],
  "chain": [
   {
    "n": 10,
    "whole_tree": 80,
    "stop_after": 80.7,
    "descend": 42.4
   },
   {
    "n": 100,
    "whole_tree": 639.5,
    "stop_after": 365.1,
    "descend": 259.3
   },
   {
    "n": 1000,
    "whole_tree": 8146.2,
    "stop_after": 4063.3,
    "descend": 3027.6
   },
   {
    "n": 10000,
    "whole_tree": 167033.9,
    "stop_after": 77273.9,
    "descend": 66232.1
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
     "f64",
     "f64.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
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
