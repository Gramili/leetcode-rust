// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "levels": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut view = Vec::new();\n    // Nulti nivo je sam koren, ili ništa ako je stablo prazno.\n    let mut level: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n    // Prazan nivo nema poslednjeg, i to je ujedno kraj.\n    while let Some(last) = level.last() {\n        // Čvorovi su sleva nadesno, pa poslednji zaklanja sve ostale.\n        view.push(last.borrow().val);\n        // Pražnjenje ostavlja zauzetu memoriju za nivo posle sledećeg.\n        for node in level.drain(..) {\n            let node = node.borrow();\n            // Prvo levo pa desno dete: tako i sledeći nivo ostaje uređen.\n            // Deca idu od svih čvorova, i od onih koji se ne vide.\n            next.extend(node.left.clone());\n            next.extend(node.right.clone());\n        }\n        std::mem::swap(&mut level, &mut next);\n    }\n    view\n}\n",
  "merge_views": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    // Pogled na podstablo, zapisan odozdo: najdublji nivo je prvi, a koren\n    // podstabla poslednji. Tako se roditelj dodaje na kraj, bez pomeranja.\n    fn view_of(node: &Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n        let Some(node) = node else {\n            return Vec::new();\n        };\n        let node = node.borrow();\n        let right = view_of(&node.right);\n        let mut view = view_of(&node.left);\n        if view.len() > right.len() {\n            // Levo je dublje. Ostaje samo deo ispod dna desnog podstabla,\n            // a gornje nivoe zaklanja desno.\n            view.truncate(view.len() - right.len());\n            view.extend(right);\n        } else {\n            // Desno je bar jednako duboko, pa se od levog ne vidi ništa.\n            view = right;\n        }\n        view.push(node.val);\n        view\n    }\n\n    let mut view = view_of(&root);\n    // Zadatak traži redosled od korena naniže.\n    view.reverse();\n    view\n}\n",
  "right_first": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    fn visit(node: &Tree, depth: usize, view: &mut Vec<i32>) {\n        let Some(node) = node else { return };\n        let node = node.borrow();\n        // U nizu je po jedan broj za svaki nivo na kom je već neko bio.\n        // Kad je dužina jednaka dubini, ovde je ovo prva poseta.\n        if depth == view.len() {\n            view.push(node.val);\n        }\n        // Desna strana ide prva, pa na svaki nivo stigne pre leve.\n        visit(&node.right, depth + 1, view);\n        // Levo se ne sme preskočiti: možda je dublje od desnog.\n        visit(&node.left, depth + 1, view);\n    }\n\n    let mut view = Vec::new();\n    visit(&root, 0, &mut view);\n    view\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "levels": 427.3,
    "right_first": 216.8,
    "merge_views": 375.4
   },
   {
    "n": 30,
    "levels": 971.1,
    "right_first": 522.4,
    "merge_views": 1177.3
   },
   {
    "n": 100,
    "levels": 2401.1,
    "right_first": 1443.9,
    "merge_views": 3733.6
   },
   {
    "n": 1000,
    "levels": 16429.8,
    "right_first": 13693.1,
    "merge_views": 37083.5
   },
   {
    "n": 10000,
    "levels": 185396.3,
    "right_first": 135749.1,
    "merge_views": 365415
   }
  ],
  "full": [
   {
    "n": 10,
    "levels": 290.7,
    "right_first": 124.2,
    "merge_views": 287.2
   },
   {
    "n": 30,
    "levels": 748.8,
    "right_first": 337,
    "merge_views": 889.5
   },
   {
    "n": 100,
    "levels": 1659.1,
    "right_first": 951,
    "merge_views": 2805
   },
   {
    "n": 1000,
    "levels": 10747.1,
    "right_first": 8594.8,
    "merge_views": 29537.7
   },
   {
    "n": 10000,
    "levels": 134155,
    "right_first": 83159.7,
    "merge_views": 272144.2
   }
  ],
  "chain": [
   {
    "n": 10,
    "levels": 345.4,
    "right_first": 225.9,
    "merge_views": 298.5
   },
   {
    "n": 30,
    "levels": 762.7,
    "right_first": 484.5,
    "merge_views": 880.3
   },
   {
    "n": 100,
    "levels": 2283.3,
    "right_first": 1376.2,
    "merge_views": 2562.9
   },
   {
    "n": 1000,
    "levels": 17068.3,
    "right_first": 12306.6,
    "merge_views": 25443.5
   },
   {
    "n": 10000,
    "levels": 177437.1,
    "right_first": 157195.1,
    "merge_views": 286984.8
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
     "mem::swap",
     "mem-swap.html"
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
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
