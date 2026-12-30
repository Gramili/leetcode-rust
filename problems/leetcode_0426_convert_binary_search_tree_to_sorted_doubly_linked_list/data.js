// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "join_rings": "use leetcode_types::{Tree, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn tree_to_doubly_list(root: Tree) -> Tree {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    /// Dva kruga u jedan: prvo ceo `a`, pa ceo `b`. Vraća početak.\n    fn join(a: Option<Node>, b: Option<Node>) -> Option<Node> {\n        let (a, b) = match (a, b) {\n            (Some(a), Some(b)) => (a, b),\n            (a, b) => return a.or(b),\n        };\n        // Poslednji čvor kruga stoji levo od prvog, pa se ne traži.\n        let b_last = b.borrow().left.clone()?;\n        let a_last = a.borrow_mut().left.replace(b_last.clone())?;\n        b_last.borrow_mut().right = Some(a.clone());\n        a_last.borrow_mut().right = Some(b.clone());\n        b.borrow_mut().left = Some(a_last);\n        Some(a)\n    }\n\n    /// Podstablo postaje krug, a vraća se njegov najmanji čvor.\n    fn ring(spot: Option<Node>) -> Option<Node> {\n        let node = spot?;\n        // Obe veze čvora odmah pokažu na njega samog: krug od jednog.\n        let left = node.borrow_mut().left.replace(node.clone());\n        let right = node.borrow_mut().right.replace(node.clone());\n        let front = join(ring(left), Some(node));\n        join(front, ring(right))\n    }\n\n    ring(root)\n}\n",
  "node_list": "use leetcode_types::{Tree, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn tree_to_doubly_list(root: Tree) -> Tree {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    /// Levo podstablo, čvor, desno podstablo. Stablo se samo čita.\n    fn collect(spot: &Option<Node>, nodes: &mut Vec<Node>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let open = node.borrow();\n        collect(&open.left, nodes);\n        // U spisak ide veza ka čvoru, a ne njegova vrednost.\n        nodes.push(node.clone());\n        collect(&open.right, nodes);\n    }\n\n    let mut nodes = Vec::new();\n    collect(&root, &mut nodes);\n\n    // Prvi sused para je na početku poslednji čvor, pa se krug sam\n    // zatvori. Parovi su (poslednji, prvi), (prvi, drugi), i tako dalje.\n    let mut before = nodes.last()?;\n    for node in &nodes {\n        // Dva odvojena reda: kod jednog čvora su oba kraja isti čvor.\n        before.borrow_mut().right = Some(node.clone());\n        node.borrow_mut().left = Some(before.clone());\n        before = node;\n    }\n    nodes.first().cloned()\n}\n",
  "rotations": "use leetcode_types::{Tree, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn tree_to_doubly_list(root: Tree) -> Tree {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    // Vrh stabla koje je ostalo, i krajevi gotovog dela liste.\n    let mut current = root;\n    let mut first: Option<Node> = None;\n    let mut last: Option<Node> = None;\n\n    while let Some(node) = current {\n        let left = node.borrow_mut().left.take();\n        if let Some(left) = left {\n            // Levo dete ide na vrh, a čvor silazi desno od njega. Ono\n            // između njih menja roditelja; redosled ostaje isti.\n            let between = left.borrow_mut().right.take();\n            node.borrow_mut().left = between;\n            left.borrow_mut().right = Some(node);\n            current = Some(left);\n            continue;\n        }\n        // Levo nema ničega: vrh je najmanji od svih preostalih.\n        current = node.borrow_mut().right.take();\n        // Dotadašnji kraj se iznosi iz `last`, pa prelazi u vezu unazad.\n        match last.take() {\n            Some(before) => {\n                before.borrow_mut().right = Some(node.clone());\n                node.borrow_mut().left = Some(before);\n            }\n            None => first = Some(node.clone()),\n        }\n        last = Some(node);\n    }\n\n    // Prazno stablo nema krajeve, pa ? odmah vraća None.\n    let (first, last) = (first?, last?);\n    // Kod jednog čvora je first isto što i last: jedan po jedan red.\n    first.borrow_mut().left = Some(last.clone());\n    last.borrow_mut().right = Some(first.clone());\n    Some(first)\n}\n",
  "stack": "use leetcode_types::{Tree, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn tree_to_doubly_list(root: Tree) -> Tree {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    // Čvorovi čije je levo podstablo u toku.\n    let mut stack: Vec<Node> = Vec::new();\n    let mut current = root;\n    // Krajevi dosad napravljene liste.\n    let mut first: Option<Node> = None;\n    let mut last: Option<Node> = None;\n\n    loop {\n        // Levo dok može. Leva veza se pri tom prazni.\n        while let Some(node) = current {\n            current = node.borrow_mut().left.take();\n            stack.push(node);\n        }\n        // Na vrhu je najmanji čvor koji još nije u listi.\n        let Some(node) = stack.pop() else {\n            break;\n        };\n        // Desno podstablo se iznosi pre nego što se veza prepiše.\n        current = node.borrow_mut().right.take();\n        // Dotadašnji kraj se iznosi iz `last`, pa prelazi u vezu unazad.\n        match last.take() {\n            Some(before) => {\n                before.borrow_mut().right = Some(node.clone());\n                node.borrow_mut().left = Some(before);\n            }\n            None => first = Some(node.clone()),\n        }\n        last = Some(node);\n    }\n\n    // Prazno stablo nema krajeve, pa ? odmah vraća None.\n    let (first, last) = (first?, last?);\n    // Kod jednog čvora je first isto što i last: jedan po jedan red.\n    first.borrow_mut().left = Some(last.clone());\n    last.borrow_mut().right = Some(first.clone());\n    Some(first)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "node_list": 96.7,
    "stack": 73.2,
    "join_rings": 85.3,
    "rotations": 50.4
   },
   {
    "n": 10,
    "node_list": 370.9,
    "stack": 204.4,
    "join_rings": 315.8,
    "rotations": 178.7
   },
   {
    "n": 30,
    "node_list": 952.2,
    "stack": 597.2,
    "join_rings": 1020.1,
    "rotations": 592.7
   },
   {
    "n": 100,
    "node_list": 2738.7,
    "stack": 1883.3,
    "join_rings": 3420.7,
    "rotations": 1973.4
   },
   {
    "n": 1000,
    "node_list": 26080.6,
    "stack": 16472.5,
    "join_rings": 33382.5,
    "rotations": 19003.8
   },
   {
    "n": 2000,
    "node_list": 54519,
    "stack": 35152.2,
    "join_rings": 68830,
    "rotations": 39560.9
   }
  ],
  "full": [
   {
    "n": 3,
    "node_list": 85.2,
    "stack": 67.6,
    "join_rings": 79.7,
    "rotations": 41.9
   },
   {
    "n": 10,
    "node_list": 284,
    "stack": 147.4,
    "join_rings": 292.6,
    "rotations": 138.5
   },
   {
    "n": 30,
    "node_list": 673.9,
    "stack": 400.8,
    "join_rings": 893.5,
    "rotations": 463.2
   },
   {
    "n": 100,
    "node_list": 1922.8,
    "stack": 1331.3,
    "join_rings": 3067.2,
    "rotations": 1581.8
   },
   {
    "n": 1000,
    "node_list": 20017.7,
    "stack": 13187.6,
    "join_rings": 30253.8,
    "rotations": 15055.4
   },
   {
    "n": 2000,
    "node_list": 39364.1,
    "stack": 27311,
    "join_rings": 61424.3,
    "rotations": 30242.3
   }
  ],
  "left": [
   {
    "n": 3,
    "node_list": 91.2,
    "stack": 71.4,
    "join_rings": 82,
    "rotations": 49.7
   },
   {
    "n": 10,
    "node_list": 295.2,
    "stack": 227.8,
    "join_rings": 293.5,
    "rotations": 157.5
   },
   {
    "n": 30,
    "node_list": 835.3,
    "stack": 524.8,
    "join_rings": 1037.1,
    "rotations": 487
   },
   {
    "n": 100,
    "node_list": 2659.2,
    "stack": 1518,
    "join_rings": 3591.1,
    "rotations": 1676.8
   },
   {
    "n": 1000,
    "node_list": 28272.1,
    "stack": 14983.5,
    "join_rings": 39864.1,
    "rotations": 15820.9
   },
   {
    "n": 2000,
    "node_list": 56756.6,
    "stack": 29211.3,
    "join_rings": 82053.1,
    "rotations": 30331.5
   }
  ],
  "right": [
   {
    "n": 3,
    "node_list": 84.9,
    "stack": 71.7,
    "join_rings": 79.3,
    "rotations": 37.9
   },
   {
    "n": 10,
    "node_list": 272,
    "stack": 127.8,
    "join_rings": 281.8,
    "rotations": 100.1
   },
   {
    "n": 30,
    "node_list": 620.7,
    "stack": 346.6,
    "join_rings": 877.3,
    "rotations": 283.1
   },
   {
    "n": 100,
    "node_list": 1720.3,
    "stack": 1038.6,
    "join_rings": 2917.8,
    "rotations": 967.6
   },
   {
    "n": 1000,
    "node_list": 19501.8,
    "stack": 8736.6,
    "join_rings": 29991.7,
    "rotations": 8773.3
   },
   {
    "n": 2000,
    "node_list": 41617.9,
    "stack": 17488.4,
    "join_rings": 61762,
    "rotations": 17996.7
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
    ],
    [
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "Tree rotation",
     "rotacija-stabla.html"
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
     "Doubly linked list",
     "dvostruko-povezana-lista.html"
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
    ]
   ]
  ]
 ]
};
