// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "explicit_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    let mut total = 0;\n    // Čvor i odgovor na pitanje: da li je on levo dete?\n    let mut stack: Vec<(Rc<RefCell<TreeNode>>, bool)> = Vec::new();\n    // Koren nema roditelja, pa nije ničije levo dete.\n    stack.extend(root.map(|root| (root, false)));\n\n    while let Some((node, is_left)) = stack.pop() {\n        let node = node.borrow();\n        if is_left && node.left.is_none() && node.right.is_none() {\n            total += node.val;\n        }\n        // Prazna deca se ne stavljaju, pa list ovde ne dodaje ništa.\n        // clone pravi novog vlasnika, a ne kopiju čvora.\n        if let Some(right) = &node.right {\n            stack.push((right.clone(), false));\n        }\n        if let Some(left) = &node.left {\n            stack.push((left.clone(), true));\n        }\n    }\n    total\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Vrednost čvora ako je list, inače ništa.\n    fn leaf_value(node: &RefCell<TreeNode>) -> Option<i32> {\n        let node = node.borrow();\n        (node.left.is_none() && node.right.is_none()).then_some(node.val)\n    }\n\n    let mut total = 0;\n    let mut current = root;\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            // Desna veza vodi u desno dete, ili kroz nit nazad do pretka.\n            current = node.borrow().right.clone();\n            continue;\n        };\n        if let Some(val) = leaf_value(&left) {\n            // Levi list je gotov odavde. U njega se ne silazi, pa u\n            // njegovu desnu vezu nikad i ne dođe nit.\n            total += val;\n            current = node.borrow().right.clone();\n            continue;\n        }\n\n        // Najdesniji čvor levog podstabla: iz njega se vraća nazad.\n        let mut last = left.clone();\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno.\n                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,\n                // Nit već postoji: levo je obiđeno. Briše se i ide desno.\n                Some(_) => {\n                    last.borrow_mut().right = None;\n                    current = node.borrow().right.clone();\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    total\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Zbir levih listova u podstablu čvora `node`, koji sam nije levo dete.\n    fn sum(mut node: Rc<RefCell<TreeNode>>) -> i32 {\n        let mut total = 0;\n        // Da li je tekući čvor levo dete? Prvi nije: on je koren ili\n        // nečije desno dete.\n        let mut is_left = false;\n        loop {\n            let left = {\n                let node = node.borrow();\n                if let Some(right) = &node.right {\n                    // clone pravi novog vlasnika, a ne kopiju čvora.\n                    total += sum(right.clone());\n                } else if is_left && node.left.is_none() {\n                    // Nema dece, a stiglo se levom vezom: levi list.\n                    total += node.val;\n                }\n                node.left.clone()\n            };\n            let Some(left) = left else {\n                return total;\n            };\n            node = left;\n            // Odavde je svaki čvor u ovoj petlji nečije levo dete.\n            is_left = true;\n        }\n    }\n\n    root.map_or(0, sum)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursive": 30,
    "explicit_stack": 66.6,
    "morris": 36.9,
    "two_calls": 35
   },
   {
    "n": 10,
    "recursive": 103,
    "explicit_stack": 158.1,
    "morris": 185.1,
    "two_calls": 129.1
   },
   {
    "n": 100,
    "recursive": 1140.2,
    "explicit_stack": 1374.1,
    "morris": 2193.9,
    "two_calls": 1397
   },
   {
    "n": 1000,
    "recursive": 10200.8,
    "explicit_stack": 12535.5,
    "morris": 23240.3,
    "two_calls": 13932.3
   }
  ],
  "balanced": [
   {
    "n": 3,
    "recursive": 21.6,
    "explicit_stack": 56,
    "morris": 20.4,
    "two_calls": 19.6
   },
   {
    "n": 10,
    "recursive": 80.5,
    "explicit_stack": 122.3,
    "morris": 140.1,
    "two_calls": 85
   },
   {
    "n": 100,
    "recursive": 771.3,
    "explicit_stack": 999.2,
    "morris": 1796.1,
    "two_calls": 968.4
   },
   {
    "n": 1000,
    "recursive": 6916.8,
    "explicit_stack": 7742.1,
    "morris": 15429.6,
    "two_calls": 7083.8
   }
  ],
  "left": [
   {
    "n": 3,
    "recursive": 19.7,
    "explicit_stack": 62.7,
    "morris": 40.5,
    "two_calls": 26
   },
   {
    "n": 10,
    "recursive": 46.5,
    "explicit_stack": 124.8,
    "morris": 231.1,
    "two_calls": 76.9
   },
   {
    "n": 100,
    "recursive": 749.6,
    "explicit_stack": 861.7,
    "morris": 2428.4,
    "two_calls": 1624.5
   },
   {
    "n": 1000,
    "recursive": 6857.6,
    "explicit_stack": 8362.9,
    "morris": 24248,
    "two_calls": 16779.9
   }
  ],
  "right": [
   {
    "n": 3,
    "recursive": 25,
    "explicit_stack": 58,
    "morris": 22,
    "two_calls": 24.4
   },
   {
    "n": 10,
    "recursive": 77,
    "explicit_stack": 92,
    "morris": 48.2,
    "two_calls": 63.6
   },
   {
    "n": 100,
    "recursive": 929.6,
    "explicit_stack": 667.5,
    "morris": 586,
    "two_calls": 766.8
   },
   {
    "n": 1000,
    "recursive": 12444.3,
    "explicit_stack": 7132.4,
    "morris": 6762.4,
    "two_calls": 9237.4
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Morris traversal",
     "morisov-obilazak.html"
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
