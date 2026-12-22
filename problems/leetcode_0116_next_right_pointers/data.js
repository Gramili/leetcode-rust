// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_parent": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    fn visit(node: &Rc<RefCell<Node>>) {\n        let node = node.borrow();\n        // Savršeno stablo: čvor ima ili oba deteta ili nijedno.\n        let (Some(left), Some(right)) = (&node.left, &node.right) else {\n            return;\n        };\n        // Braća: levo dete pokazuje na desno.\n        left.borrow_mut().next = Some(right.clone());\n        // Rođaci: sused roditelja već stoji u node.next, jer je upisan\n        // pre silaska. Prvo njegovo dete je sused našeg desnog deteta.\n        if let Some(neighbour) = &node.next {\n            right.borrow_mut().next = neighbour.borrow().left.clone();\n        }\n        visit(left);\n        visit(right);\n    }\n\n    if let Some(node) = &root {\n        visit(node);\n    }\n    root\n}\n",
  "level_above": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    // Prvi čvor nivoa koji je već povezan. Nivo 0 ima samo koren.\n    let mut first = root.clone();\n\n    while let Some(start) = first {\n        // Sledeći nivo počinje levim detetom. Ako ga nema, ovo su\n        // listovi, i ispod njih nema šta da se povezuje.\n        first = start.borrow().left.clone();\n        if first.is_none() {\n            break;\n        }\n        // Prolaz kroz gornji nivo, samo preko veza next.\n        let mut current = Some(start);\n        while let Some(node) = current {\n            let node = node.borrow();\n            if let (Some(left), Some(right)) = (&node.left, &node.right) {\n                // Braća: levo dete pokazuje na desno.\n                left.borrow_mut().next = Some(right.clone());\n                // Rođaci: preko suseda roditelja, ako on postoji.\n                if let Some(neighbour) = &node.next {\n                    right.borrow_mut().next = neighbour.borrow().left.clone();\n                }\n            }\n            current = node.next.clone();\n        }\n    }\n    root\n}\n",
  "queue": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    let mut queue: VecDeque<_> = root.iter().cloned().collect();\n    // Koliko je čvorova dosad izašlo iz reda.\n    let mut number = 0_usize;\n\n    while let Some(node) = queue.pop_front() {\n        number += 1;\n        let mut node = node.borrow_mut();\n        // Deca staju na kraj, iza svih koji su još na ovom nivou.\n        queue.extend(node.left.clone());\n        queue.extend(node.right.clone());\n        // Nivoi imaju 1, 2, 4, 8... čvorova, pa su poslednji na nivou\n        // 1. 3. 7. i 15. po redu: za jedan manje od stepena dvojke.\n        if !(number + 1).is_power_of_two() {\n            node.next = queue.front().cloned();\n        }\n    }\n    root\n}\n",
  "seam": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    fn sew(spot: &Option<Rc<RefCell<Node>>>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        // Posle ova dva poziva svako podstablo je za sebe povezano.\n        sew(&node.left);\n        sew(&node.right);\n\n        // Nedostaje samo po jedna veza na svakom nivou ispod čvora.\n        let (mut left, mut right) = (node.left.clone(), node.right.clone());\n        while let (Some(a), Some(b)) = (left, right) {\n            // Levo se silazi desnom ivicom, a desno levom. U savršenom\n            // stablu su obe pune, pa stižu na isti nivo i zajedno stanu.\n            left = a.borrow().right.clone();\n            right = b.borrow().left.clone();\n            a.borrow_mut().next = Some(b);\n        }\n    }\n\n    sew(&root);\n    root\n}\n"
 },
 "bench": {
  "by_level": [
   {
    "n": 3,
    "queue": 127.2,
    "seam": 43.9,
    "from_parent": 26.1,
    "level_above": 23.9
   },
   {
    "n": 7,
    "queue": 196.7,
    "seam": 98.6,
    "from_parent": 54.5,
    "level_above": 42.1
   },
   {
    "n": 31,
    "queue": 728.3,
    "seam": 502.1,
    "from_parent": 260.5,
    "level_above": 165.8
   },
   {
    "n": 127,
    "queue": 2464.8,
    "seam": 2112.7,
    "from_parent": 1058.2,
    "level_above": 680.8
   },
   {
    "n": 1023,
    "queue": 18179.2,
    "seam": 17132.2,
    "from_parent": 9052.6,
    "level_above": 6052.2
   },
   {
    "n": 4095,
    "queue": 78820.8,
    "seam": 71573.2,
    "from_parent": 37131.4,
    "level_above": 25218.8
   }
  ],
  "by_branch": [
   {
    "n": 3,
    "queue": 135,
    "seam": 45,
    "from_parent": 26.5,
    "level_above": 22.9
   },
   {
    "n": 7,
    "queue": 204.4,
    "seam": 107.8,
    "from_parent": 57.2,
    "level_above": 42.5
   },
   {
    "n": 31,
    "queue": 875.4,
    "seam": 490.5,
    "from_parent": 277.3,
    "level_above": 187.6
   },
   {
    "n": 127,
    "queue": 2611.5,
    "seam": 2096,
    "from_parent": 1119.8,
    "level_above": 748.5
   },
   {
    "n": 1023,
    "queue": 20707.2,
    "seam": 17821.6,
    "from_parent": 9457.1,
    "level_above": 7416.3
   },
   {
    "n": 4095,
    "queue": 86468.3,
    "seam": 74869.5,
    "from_parent": 38960.1,
    "level_above": 33196.8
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
    ],
    [
     "Next pointers on a level",
     "veza-ka-susedu.html"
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
     "Linked list",
     "povezana-lista.html"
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
