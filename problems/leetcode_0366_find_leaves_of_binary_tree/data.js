// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "child_counts": "use std::cell::RefCell;\nuse std::rc::Rc;\n\nuse leetcode_types::TreeNode;\n\npub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    // Svi čvorovi na jednom spisku; dalje se pominju samo rednim brojem.\n    let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut parents = vec![0];\n    let mut children = Vec::new();\n    let mut at = 0;\n    while at < order.len() {\n        let link = order[at].clone();\n        let node = link.borrow();\n        let mut count = 0;\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            order.push(child.clone());\n            parents.push(at);\n            count += 1;\n        }\n        children.push(count);\n        at += 1;\n    }\n\n    let mut rounds = Vec::new();\n    let mut round: Vec<usize> = (0..order.len()).filter(|&i| children[i] == 0).collect();\n    while !round.is_empty() {\n        rounds.push(round.iter().map(|&i| order[i].borrow().val).collect());\n        let mut next = Vec::new();\n        // Koren je na mestu 0 i nema kome da javi.\n        for &i in round.iter().filter(|&&i| i != 0) {\n            let parent = parents[i];\n            children[parent] -= 1;\n            // Otišlo je i poslednje dete, pa je u sledećem krugu on list.\n            if children[parent] == 0 {\n                next.push(parent);\n            }\n        }\n        round = next;\n    }\n    rounds\n}\n",
  "heights": "use std::cell::RefCell;\nuse std::rc::Rc;\n\nuse leetcode_types::TreeNode;\n\npub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    /// Vrati visinu podstabla, a usput svaki čvor upiše u njegov krug.\n    fn height(spot: &Option<Rc<RefCell<TreeNode>>>, rounds: &mut Vec<Vec<i32>>) -> usize {\n        let Some(link) = spot else { return 0 };\n        let node = link.borrow();\n        let left = height(&node.left, rounds);\n        let right = height(&node.right, rounds);\n        // Čvor otpada tek posle višeg od dva podstabla.\n        let round = left.max(right);\n        // Krug otvara prvi čvor koji u njega stigne; preskoka nema, jer\n        // je dete iz prethodnog kruga već upisano.\n        if rounds.len() == round {\n            rounds.push(Vec::new());\n        }\n        rounds[round].push(node.val);\n        round + 1\n    }\n\n    let mut rounds = Vec::new();\n    height(&root, &mut rounds);\n    rounds\n}\n",
  "peel": "use std::cell::RefCell;\nuse std::rc::Rc;\n\nuse leetcode_types::TreeNode;\n\npub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    /// Obriše sve listove ispod ovog mesta i upiše njihove vrednosti.\n    fn strip(spot: &mut Option<Rc<RefCell<TreeNode>>>, leaves: &mut Vec<i32>) {\n        let Some(link) = spot else { return };\n        let mut node = link.borrow_mut();\n        if node.left.is_none() && node.right.is_none() {\n            leaves.push(node.val);\n            // Pozajmica mora da prestane pre nego što se čvor obriše.\n            drop(node);\n            *spot = None;\n            // Izlazi se odmah: ko sada postane list, čeka sledeći krug.\n            return;\n        }\n        strip(&mut node.left, leaves);\n        strip(&mut node.right, leaves);\n    }\n\n    let mut root = root;\n    let mut rounds = Vec::new();\n    while root.is_some() {\n        // Svaki krug kreće od korena, kroz sve što je još ostalo.\n        let mut leaves = Vec::new();\n        strip(&mut root, &mut leaves);\n        rounds.push(leaves);\n    }\n    rounds\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "peel": 743.1,
    "child_counts": 1604.7,
    "heights": 644.7,
    "release": 232.3
   },
   {
    "n": 30,
    "peel": 2736.4,
    "child_counts": 3915.3,
    "heights": 2110,
    "release": 739.5
   },
   {
    "n": 100,
    "peel": 7970.9,
    "child_counts": 11226,
    "heights": 6263.9,
    "release": 2458.4
   },
   {
    "n": 1000,
    "peel": 82893.3,
    "child_counts": 80689.1,
    "heights": 55482.5,
    "release": 24616.6
   }
  ],
  "balanced": [
   {
    "n": 10,
    "peel": 468.9,
    "child_counts": 1316.5,
    "heights": 456.7,
    "release": 190.3
   },
   {
    "n": 30,
    "peel": 1274.1,
    "child_counts": 2572.5,
    "heights": 1478.6,
    "release": 532.4
   },
   {
    "n": 100,
    "peel": 4257.3,
    "child_counts": 8254.6,
    "heights": 4531.9,
    "release": 1986.7
   },
   {
    "n": 1000,
    "peel": 43002.5,
    "child_counts": 53198.8,
    "heights": 40696.2,
    "release": 17836.6
   }
  ],
  "chain": [
   {
    "n": 10,
    "peel": 1289,
    "child_counts": 3018.7,
    "heights": 947.7,
    "release": 225.1
   },
   {
    "n": 30,
    "peel": 6930.4,
    "child_counts": 4558.4,
    "heights": 2873.2,
    "release": 776.9
   },
   {
    "n": 100,
    "peel": 55585.2,
    "child_counts": 13090.8,
    "heights": 9444.3,
    "release": 2805.8
   },
   {
    "n": 1000,
    "peel": 5939262.7,
    "child_counts": 112289,
    "heights": 89116.5,
    "release": 28602.5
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Kahn's algorithm",
     "kanov-algoritam.html"
    ],
    [
     "Leaf peeling",
     "skidanje-listova.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "&mut Option",
     "mut-option.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ]
   ]
  ]
 ]
};
