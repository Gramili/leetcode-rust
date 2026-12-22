// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "level_by_level": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    fn is_leaf(node: &Rc<RefCell<TreeNode>>) -> bool {\n        let node = node.borrow();\n        node.left.is_none() && node.right.is_none()\n    }\n\n    let Some(root) = root else {\n        return 0;\n    };\n    if is_leaf(&root) {\n        return 1;\n    }\n    // Jedan ceo nivo, u kom sigurno nema lista, i mesto za sledeći.\n    let mut level = vec![root];\n    let mut below = Vec::new();\n    let mut depth = 1;\n\n    // Svako stablo ima bar jedan list, pa se petlja uvek završi.\n    loop {\n        for node in level.drain(..) {\n            let node = node.borrow();\n            for child in [&node.left, &node.right].into_iter().flatten() {\n                if is_leaf(child) {\n                    // Na nivou depth i iznad njega lista nema, pa bližeg\n                    // od ovoga ne može da bude.\n                    return depth + 1;\n                }\n                below.push(child.clone());\n            }\n        }\n        // Nizovi menjaju uloge, pa se njihova memorija koristi ponovo.\n        std::mem::swap(&mut level, &mut below);\n        depth += 1;\n    }\n}\n",
  "pruned_descent": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// `depth` je dubina čvora `node`, uvek manja od `best`.\n    fn visit(node: &Rc<RefCell<TreeNode>>, depth: i32, best: &mut i32) {\n        let node = node.borrow();\n        if node.left.is_none() && node.right.is_none() {\n            // Do lista se stiže samo ako je bliži od prethodnog.\n            *best = depth;\n            return;\n        }\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            // Granica se čita pre svakog deteta, jer ju je levo podstablo\n            // možda upravo spustilo.\n            if depth + 1 < *best {\n                visit(child, depth + 1, best);\n            }\n        }\n    }\n\n    // Prazno stablo nema list, pa bi ispod ostao najveći mogući broj.\n    let Some(root) = root else {\n        return 0;\n    };\n    let mut best = i32::MAX;\n    visit(&root, 1, &mut best);\n    best\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Broj čvorova na najkraćem putu od `node` do lista ispod njega.\n    fn nearest(node: &Rc<RefCell<TreeNode>>) -> i32 {\n        let node = node.borrow();\n        match (&node.left, &node.right) {\n            // List: put se ovde završava, i na njemu je samo ovaj čvor.\n            (None, None) => 1,\n            // Jedna strana je prazna. Kroz nju ne vodi nijedan put, pa\n            // njena nula ne sme da uđe u poređenje.\n            (Some(only), None) | (None, Some(only)) => 1 + nearest(only),\n            // Tek kad postoje oba deteta, ima šta da se bira.\n            (Some(left), Some(right)) => 1 + nearest(left).min(nearest(right)),\n        }\n    }\n\n    // Prazno stablo nema nijedan list, a dogovoren odgovor je nula.\n    root.as_ref().map_or(0, nearest)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursive": 31.4,
    "pruned_descent": 31.5,
    "level_by_level": 86
   },
   {
    "n": 10,
    "recursive": 111.2,
    "pruned_descent": 83.2,
    "level_by_level": 159.5
   },
   {
    "n": 100,
    "recursive": 1423.1,
    "pruned_descent": 311.3,
    "level_by_level": 416.8
   },
   {
    "n": 1000,
    "recursive": 25478.3,
    "pruned_descent": 2098.9,
    "level_by_level": 1390.7
   },
   {
    "n": 10000,
    "recursive": 255271.4,
    "pruned_descent": 5809.5,
    "level_by_level": 2939.2
   },
   {
    "n": 100000,
    "recursive": 2622492.1,
    "pruned_descent": 14399.7,
    "level_by_level": 7442.1
   }
  ],
  "even": [
   {
    "n": 3,
    "recursive": 21.8,
    "pruned_descent": 18.5,
    "level_by_level": 43.9
   },
   {
    "n": 10,
    "recursive": 80.4,
    "pruned_descent": 60.8,
    "level_by_level": 146.1
   },
   {
    "n": 100,
    "recursive": 870.4,
    "pruned_descent": 738.5,
    "level_by_level": 1009.7
   },
   {
    "n": 1000,
    "recursive": 19202.3,
    "pruned_descent": 15211.2,
    "level_by_level": 11623
   },
   {
    "n": 10000,
    "recursive": 211136.7,
    "pruned_descent": 142671,
    "level_by_level": 93465.8
   },
   {
    "n": 100000,
    "recursive": 2163443.1,
    "pruned_descent": 1931646.8,
    "level_by_level": 1882188.4
   }
  ],
  "near": [
   {
    "n": 3,
    "recursive": 21.3,
    "pruned_descent": 18.6,
    "level_by_level": 57.3
   },
   {
    "n": 10,
    "recursive": 73.7,
    "pruned_descent": 40.8,
    "level_by_level": 65.6
   },
   {
    "n": 100,
    "recursive": 883.1,
    "pruned_descent": 407.8,
    "level_by_level": 76.4
   },
   {
    "n": 1000,
    "recursive": 18293.7,
    "pruned_descent": 6206.8,
    "level_by_level": 108
   },
   {
    "n": 10000,
    "recursive": 207561,
    "pruned_descent": 71706.9,
    "level_by_level": 154.5
   },
   {
    "n": 100000,
    "recursive": 2148554.5,
    "pruned_descent": 718173.8,
    "level_by_level": 336.1
   }
  ],
  "chain": [
   {
    "n": 3,
    "recursive": 32.3,
    "pruned_descent": 34.1,
    "level_by_level": 93.5
   },
   {
    "n": 10,
    "recursive": 105.1,
    "pruned_descent": 125.4,
    "level_by_level": 229.8
   },
   {
    "n": 100,
    "recursive": 1090.5,
    "pruned_descent": 1391.8,
    "level_by_level": 1857.4
   },
   {
    "n": 1000,
    "recursive": 14938.6,
    "pruned_descent": 17230.9,
    "level_by_level": 19990.3
   },
   {
    "n": 10000,
    "recursive": 160515.3,
    "pruned_descent": 179996.3,
    "level_by_level": 202024
   },
   {
    "n": 100000,
    "recursive": 1785235.9,
    "pruned_descent": 2115831.1,
    "level_by_level": 1985094.5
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
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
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
     "Vec::drain",
     "drain.html"
    ]
   ]
  ]
 ]
};
