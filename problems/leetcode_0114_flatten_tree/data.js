// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "collect_nodes": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    /// Čvor, pa levo podstablo, pa desno. Stablo se ovde samo čita.\n    fn collect(spot: &Option<Node>, nodes: &mut Vec<Node>) {\n        let Some(node) = spot else {\n            return;\n        };\n        // Prepisuje se veza ka čvoru, a ne vrednost: treba nam baš on.\n        nodes.push(node.clone());\n        let node = node.borrow();\n        collect(&node.left, nodes);\n        collect(&node.right, nodes);\n    }\n\n    let mut nodes = Vec::new();\n    collect(root, &mut nodes);\n\n    // Spisak drži svaki čvor u životu, pa stare veze smeju da nestanu\n    // bilo kojim redom. Poslednji čvor nema para i već je list.\n    for pair in nodes.windows(2) {\n        let mut node = pair[0].borrow_mut();\n        node.left = None;\n        node.right = Some(pair[1].clone());\n    }\n}\n",
  "from_the_end": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    /// `after` je gotov deo liste: sve što dolazi posle ovog podstabla.\n    /// Vraća se isti čvor, sada kao početak duže liste.\n    fn visit(node: Node, mut after: Option<Node>) -> Node {\n        // Oba deteta se iznesu odmah, pa obe veze ostaju prazne.\n        let mut open = node.borrow_mut();\n        let (left, right) = (open.left.take(), open.right.take());\n        // Obrnut red: prvo ono što je u listi na samom kraju.\n        if let Some(right) = right {\n            after = Some(visit(right, after));\n        }\n        if let Some(left) = left {\n            after = Some(visit(left, after));\n        }\n        // Sve posle ovog čvora je gotovo, i on staje ispred toga.\n        open.right = after;\n        drop(open);\n        node\n    }\n\n    if let Some(node) = root.take() {\n        *root = Some(visit(node, None));\n    }\n}\n",
  "splice": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    let mut current = root.clone();\n\n    while let Some(node) = current {\n        let mut open = node.borrow_mut();\n        // Bez levog deteta je čvor već u redu, pa se samo ide dalje.\n        if let Some(left) = open.left.take() {\n            if let Some(right) = open.right.take() {\n                // Poslednji u levom podstablu: udesno dok god ima kuda.\n                let mut last = left.clone();\n                loop {\n                    let next = last.borrow().right.clone();\n                    match next {\n                        Some(next) => last = next,\n                        None => break,\n                    }\n                }\n                // U redosledu preorder desno podstablo ide baš iza njega.\n                last.borrow_mut().right = Some(right);\n            }\n            open.right = Some(left);\n        }\n        // Ovaj čvor je gotov. Sledeći u listi je njegovo desno dete.\n        current = open.right.clone();\n    }\n}\n",
  "stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    let mut stack: Vec<Node> = root.iter().cloned().collect();\n    // Kraj dosad napravljene liste.\n    let mut last: Option<Node> = None;\n\n    while let Some(node) = stack.pop() {\n        {\n            // take iznosi dete i ostavlja praznu vezu. Desno ide prvo na\n            // stek, pa je levo iznad njega i prvo će biti skinuto.\n            let mut open = node.borrow_mut();\n            stack.extend(open.right.take());\n            stack.extend(open.left.take());\n        }\n        // Čvor postaje novi kraj, a dotadašnji kraj pokazuje na njega.\n        if let Some(before) = last.replace(node.clone()) {\n            before.borrow_mut().right = Some(node);\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "collect_nodes": 83,
    "stack": 81.2,
    "from_the_end": 34.2,
    "splice": 30.8
   },
   {
    "n": 10,
    "collect_nodes": 350.2,
    "stack": 203.9,
    "from_the_end": 114.7,
    "splice": 132.6
   },
   {
    "n": 30,
    "collect_nodes": 922.7,
    "stack": 541.8,
    "from_the_end": 380.3,
    "splice": 469.6
   },
   {
    "n": 100,
    "collect_nodes": 2902.1,
    "stack": 1781.5,
    "from_the_end": 1214.9,
    "splice": 1547.4
   },
   {
    "n": 1000,
    "collect_nodes": 28754.6,
    "stack": 15570.7,
    "from_the_end": 12076.4,
    "splice": 15224.3
   },
   {
    "n": 2000,
    "collect_nodes": 55437.9,
    "stack": 32505.3,
    "from_the_end": 22184.1,
    "splice": 29965.5
   }
  ],
  "full": [
   {
    "n": 3,
    "collect_nodes": 78.8,
    "stack": 93.5,
    "from_the_end": 26.5,
    "splice": 25.4
   },
   {
    "n": 10,
    "collect_nodes": 269.9,
    "stack": 161,
    "from_the_end": 78.8,
    "splice": 91.3
   },
   {
    "n": 30,
    "collect_nodes": 648.9,
    "stack": 383.8,
    "from_the_end": 233.5,
    "splice": 320.9
   },
   {
    "n": 100,
    "collect_nodes": 2023.1,
    "stack": 1113.3,
    "from_the_end": 831.5,
    "splice": 1160.2
   },
   {
    "n": 1000,
    "collect_nodes": 23099.2,
    "stack": 10663.5,
    "from_the_end": 7463.7,
    "splice": 12085.8
   },
   {
    "n": 2000,
    "collect_nodes": 48077,
    "stack": 21577,
    "from_the_end": 14610.7,
    "splice": 23630.6
   }
  ],
  "chain": [
   {
    "n": 3,
    "collect_nodes": 92.7,
    "stack": 60.8,
    "from_the_end": 34.1,
    "splice": 30.3
   },
   {
    "n": 10,
    "collect_nodes": 339.2,
    "stack": 152.4,
    "from_the_end": 105.8,
    "splice": 99.4
   },
   {
    "n": 30,
    "collect_nodes": 922.3,
    "stack": 427.1,
    "from_the_end": 428.7,
    "splice": 296.3
   },
   {
    "n": 100,
    "collect_nodes": 2775.6,
    "stack": 1329.2,
    "from_the_end": 1492.3,
    "splice": 943.6
   },
   {
    "n": 1000,
    "collect_nodes": 27801.2,
    "stack": 13000.3,
    "from_the_end": 16024.1,
    "splice": 7789.8
   },
   {
    "n": 2000,
    "collect_nodes": 57066.5,
    "stack": 24828.5,
    "from_the_end": 35238,
    "splice": 17138.5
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
     "Linked list",
     "povezana-lista.html"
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
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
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
     "Linked list",
     "povezana-lista.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "Option::replace",
     "option-replace.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
