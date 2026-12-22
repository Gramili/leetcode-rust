// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "depth_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Čvorovi koji čekaju, svaki sa svojom dubinom. Koren je na dubini 1.\n    let mut stack = Vec::new();\n    stack.extend(root.map(|root| (root, 1)));\n    let mut deepest = 0;\n\n    while let Some((node, depth)) = stack.pop() {\n        // Ne mora da se proverava da li je list: dete će samo dati veći\n        // broj.\n        deepest = deepest.max(depth);\n        let node = node.borrow();\n        for child in [&node.right, &node.left].into_iter().flatten() {\n            // Dete je za jedan dublje od ovog čvora. clone pravi samo još\n            // jednu vezu ka njemu.\n            stack.push((child.clone(), depth + 1));\n        }\n    }\n    deepest\n}\n",
  "level_by_level": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // U redu je na početku svakog kruga tačno jedan nivo. Iz praznog\n    // korena nastaje prazan red.\n    let mut queue: VecDeque<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut depth = 0;\n\n    while !queue.is_empty() {\n        depth += 1;\n        // Dužina se čita pre petlje: ono što se u njoj doda je već\n        // sledeći nivo.\n        for _ in 0..queue.len() {\n            let Some(node) = queue.pop_front() else {\n                break;\n            };\n            let node = node.borrow();\n            // extend nad Option dodaje jedno dete ili nijedno.\n            queue.extend(node.left.clone());\n            queue.extend(node.right.clone());\n        }\n    }\n    depth\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    let mut current = root;\n    // Dubina tekućeg čvora i najveća viđena.\n    let (mut depth, mut deepest) = (1, 0);\n\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            // Najdublji čvor je list, dakle nema levo dete. Zato je\n            // dovoljno da se dubina gleda samo ovde.\n            deepest = deepest.max(depth);\n            // Desna veza je ili dete ili nit; za nit se broj ispravlja\n            // kasnije, kad se na drugom kraju prepozna.\n            current = node.borrow().right.clone();\n            depth += 1;\n            continue;\n        };\n\n        // Najdesniji čvor levog podstabla, i koliko je on ispod node.\n        let mut last = left.clone();\n        let mut below = 1;\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno. ptr_eq poredi adrese, a ne vrednosti.\n                Some(next) if !Rc::ptr_eq(&next, &node) => {\n                    last = next;\n                    below += 1;\n                }\n                // Nit postoji, dakle došlo se kroz nju. Brojač je zato za\n                // below + 1 veći od prave dubine.\n                Some(_) => {\n                    last.borrow_mut().right = None;\n                    depth -= below + 1;\n                    // Dalje se ide u desno dete, koje je za jedan dublje.\n                    current = node.borrow().right.clone();\n                    depth += 1;\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    current = Some(left);\n                    depth += 1;\n                    break;\n                }\n            }\n        }\n    }\n    deepest\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Broj nivoa u podstablu čiji je koren `node`.\n    fn height(node: &Rc<RefCell<TreeNode>>) -> i32 {\n        // Stablo se samo gleda, pa je dovoljna pozajmica za čitanje.\n        let node = node.borrow();\n        // Prvo odgovore oba deteta. map_or daje nulu za prazno mesto, pa\n        // se za njega funkcija i ne poziva.\n        let left = node.left.as_ref().map_or(0, height);\n        let right = node.right.as_ref().map_or(0, height);\n        // Tek onda ovaj čvor: duži put plus on sam.\n        1 + left.max(right)\n    }\n\n    // Koren sme da bude prazan; tada nema nijednog nivoa.\n    root.as_ref().map_or(0, height)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "level_by_level": 93.8,
    "depth_stack": 72.3,
    "morris": 54.6,
    "recursive": 31.7
   },
   {
    "n": 10,
    "level_by_level": 256.7,
    "depth_stack": 173.7,
    "morris": 237,
    "recursive": 111.7
   },
   {
    "n": 30,
    "level_by_level": 733.7,
    "depth_stack": 531.8,
    "morris": 836.6,
    "recursive": 383.5
   },
   {
    "n": 100,
    "level_by_level": 2211.7,
    "depth_stack": 1581,
    "morris": 2790.3,
    "recursive": 1264.4
   },
   {
    "n": 1000,
    "level_by_level": 18846.3,
    "depth_stack": 15495.5,
    "morris": 28196.8,
    "recursive": 12452.8
   },
   {
    "n": 10000,
    "level_by_level": 216148.4,
    "depth_stack": 153505.7,
    "morris": 274763.3,
    "recursive": 124098.8
   }
  ],
  "even": [
   {
    "n": 3,
    "level_by_level": 111.2,
    "depth_stack": 64.4,
    "morris": 44.5,
    "recursive": 21.4
   },
   {
    "n": 10,
    "level_by_level": 214,
    "depth_stack": 135.4,
    "morris": 201.3,
    "recursive": 78.4
   },
   {
    "n": 30,
    "level_by_level": 566.7,
    "depth_stack": 378.6,
    "morris": 651.9,
    "recursive": 213
   },
   {
    "n": 100,
    "level_by_level": 1683.4,
    "depth_stack": 1267,
    "morris": 2268.4,
    "recursive": 854.8
   },
   {
    "n": 1000,
    "level_by_level": 14016.4,
    "depth_stack": 10131.1,
    "morris": 22949.7,
    "recursive": 7960
   },
   {
    "n": 10000,
    "level_by_level": 178780.4,
    "depth_stack": 115071.2,
    "morris": 252216.1,
    "recursive": 91706.5
   }
  ],
  "chain": [
   {
    "n": 3,
    "level_by_level": 74.2,
    "depth_stack": 73,
    "morris": 57,
    "recursive": 33.4
   },
   {
    "n": 10,
    "level_by_level": 205.1,
    "depth_stack": 166,
    "morris": 250.8,
    "recursive": 103.2
   },
   {
    "n": 30,
    "level_by_level": 551,
    "depth_stack": 424.7,
    "morris": 790.9,
    "recursive": 407.7
   },
   {
    "n": 100,
    "level_by_level": 1658.3,
    "depth_stack": 1281.1,
    "morris": 2575,
    "recursive": 1352.1
   },
   {
    "n": 1000,
    "level_by_level": 16892.7,
    "depth_stack": 12784.6,
    "morris": 25193.1,
    "recursive": 12802
   },
   {
    "n": 10000,
    "level_by_level": 167115.1,
    "depth_stack": 120332.3,
    "morris": 259632.9,
    "recursive": 137586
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
     "VecDeque",
     "vecdeque.html"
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
     "extend",
     "extend.html"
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
