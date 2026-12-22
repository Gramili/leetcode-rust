// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_top": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Spot = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Najveći zbir puta koji kreće iz `spot` i ide samo naniže. Prazno\n    /// mesto daje nulu: to je isto kao da se ne siđe nikud.\n    fn down(spot: &Spot) -> i32 {\n        let Some(node) = spot else { return 0 };\n        let node = node.borrow();\n        // Grana sa negativnim zbirom se ne uzima, pa najgore što može je 0.\n        let best = down(&node.left).max(down(&node.right)).max(0);\n        node.val + best\n    }\n\n    /// Najbolji put u podstablu: proba svaki čvor kao vrh, i svaki put\n    /// iznova silazi u obe strane.\n    fn every(spot: &Spot, best: &mut i32) {\n        let Some(node) = spot else { return };\n        let node = node.borrow();\n        // Oba kraka se računaju od nule, i za svaki vrh ponovo.\n        let left = down(&node.left).max(0);\n        let right = down(&node.right).max(0);\n        *best = (*best).max(node.val + left + right);\n        every(&node.left, best);\n        every(&node.right, best);\n    }\n\n    // Bar jedan čvor uvek postoji, pa početna vrednost biva zamenjena.\n    let mut best = i32::MIN;\n    every(&root, &mut best);\n    best\n}\n",
  "levels_backward": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Za svaki čvor: vrednost i mesta dece u istom nizu (0 je „nema“,\n    // jer na mestu 0 je koren, a on nije ničije dete).\n    let mut nodes: Vec<(i32, usize, usize)> = Vec::new();\n    let mut queue = Vec::from_iter(root);\n    let mut next = 0;\n    while next < queue.len() {\n        let node = queue[next].clone();\n        let node = node.borrow();\n        let mut child = |spot: &Option<Rc<RefCell<TreeNode>>>| match spot {\n            Some(kid) => {\n                queue.push(kid.clone());\n                queue.len() - 1\n            }\n            None => 0,\n        };\n        let (left, right) = (child(&node.left), child(&node.right));\n        nodes.push((node.val, left, right));\n        next += 1;\n    }\n    // Veze više nisu potrebne; brojevi su u nodes.\n    drop(queue);\n\n    // gains[i]: najveći zbir puta naniže iz čvora i. Mesto 0 se čita i za\n    // prazno dete, pa se tamo privremeno drži nula.\n    let mut gains = vec![0; nodes.len()];\n    let mut best = i32::MIN;\n    for (i, &(val, left, right)) in nodes.iter().enumerate().rev() {\n        let (l, r) = (gains[left].max(0), gains[right].max(0));\n        best = best.max(val + l + r);\n        gains[i] = val + l.max(r);\n    }\n    best\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Vraća najveći zbir puta koji kreće iz čvora i ide samo naniže.\n    /// Usput upisuje u `best` najbolji put koji ima vrh u ovom čvoru.\n    fn gain(spot: &Option<Rc<RefCell<TreeNode>>>, best: &mut i32) -> i32 {\n        let Some(node) = spot else { return 0 };\n        let node = node.borrow();\n        // Negativan doprinos se odbacuje: tada se u tu stranu ne silazi.\n        let left = gain(&node.left, best).max(0);\n        let right = gain(&node.right, best).max(0);\n        // Put koji se ovde savija koristi obe strane, ali ne sme naviše.\n        *best = (*best).max(node.val + left + right);\n        // Roditelju se nudi samo jedna strana: put ne sme da se račva.\n        node.val + left.max(right)\n    }\n\n    let mut best = i32::MIN;\n    gain(&root, &mut best);\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_top": 444.7,
    "levels_backward": 661.5,
    "recursive": 146.9
   },
   {
    "n": 100,
    "every_top": 8611.8,
    "levels_backward": 2961.8,
    "recursive": 1677.2
   },
   {
    "n": 1000,
    "every_top": 130825.8,
    "levels_backward": 24265.8,
    "recursive": 16426.8
   },
   {
    "n": 30000,
    "every_top": 6879450,
    "levels_backward": 1425914.8,
    "recursive": 494760.6
   }
  ],
  "full": [
   {
    "n": 10,
    "every_top": 232.2,
    "levels_backward": 508.7,
    "recursive": 84.3
   },
   {
    "n": 100,
    "every_top": 3963,
    "levels_backward": 2555.3,
    "recursive": 1005.7
   },
   {
    "n": 1000,
    "every_top": 58196.1,
    "levels_backward": 18705.6,
    "recursive": 10111.9
   },
   {
    "n": 30000,
    "every_top": 2922273,
    "levels_backward": 1211722,
    "recursive": 304186.6
   }
  ],
  "deep": [
   {
    "n": 10,
    "every_top": 563.9,
    "levels_backward": 643.4,
    "recursive": 139
   },
   {
    "n": 100,
    "every_top": 32996.5,
    "levels_backward": 3040.4,
    "recursive": 1695.9
   },
   {
    "n": 1000,
    "every_top": 3169376.9,
    "levels_backward": 22333.5,
    "recursive": 16915.9
   },
   {
    "n": 30000,
    "every_top": null,
    "levels_backward": 1214236.2,
    "recursive": 525111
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
     "Brute force",
     "gruba-sila.html"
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
     "enumerate",
     "enumerate.html"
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
     "&mut Option",
     "mut-option.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
