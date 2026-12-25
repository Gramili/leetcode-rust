// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backward": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Za svaki čvor: mesto roditelja, zbir bez kuće i zbir sa njom.\n    let mut sums: Vec<(usize, i32, i32)> = Vec::new();\n    // Koren nema roditelja, pa kao da je sam sebi roditelj.\n    let mut waiting = Vec::from_iter(root.map(|node| (node, 0)));\n    while let Some((node, parent)) = waiting.pop() {\n        let node = node.borrow();\n        let here = sums.len();\n        // Za početak: preskočena kuća daje 0, a uzeta svoj iznos.\n        sums.push((parent, 0, node.val));\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            waiting.push((child.clone(), here));\n        }\n    }\n    // Otpozadi je svako dete gotovo pre roditelja, i samo mu javi svoje.\n    for i in (1..sums.len()).rev() {\n        let (parent, skip, take) = sums[i];\n        sums[parent].1 += skip.max(take);\n        sums[parent].2 += skip;\n    }\n    // Stablo ima bar jedan čvor; za prazno bi odgovor bio 0.\n    sums.first().map_or(0, |&(_, skip, take)| skip.max(take))\n}\n",
  "every_plan": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Najviše što može da se uzme iz podstabla.\n    fn best(spot: &Tree) -> i32 {\n        let Some(node) = spot else { return 0 };\n        let node = node.borrow();\n        // Kuća se preskače: svako dete odlučuje za sebe.\n        let skip = best(&node.left) + best(&node.right);\n        // Kuća se uzima: deca otpadaju, pa se pitaju unuci.\n        let mut take = node.val;\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            let child = child.borrow();\n            take += best(&child.left) + best(&child.right);\n        }\n        skip.max(take)\n    }\n\n    best(&root)\n}\n",
  "memo": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::rc::Rc;\n\npub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n    // Ključ je adresa čvora: vrednosti se ponavljaju, a adrese ne.\n    type Known = HashMap<*const RefCell<TreeNode>, i32>;\n\n    fn best(spot: &Tree, known: &mut Known) -> i32 {\n        let Some(rc) = spot else { return 0 };\n        if let Some(&answer) = known.get(&Rc::as_ptr(rc)) {\n            return answer;\n        }\n        let node = rc.borrow();\n        let skip = best(&node.left, known) + best(&node.right, known);\n        let mut take = node.val;\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            let child = child.borrow();\n            // Unuci su već u mapi: obišli su ih pozivi za decu.\n            take += best(&child.left, known) + best(&child.right, known);\n        }\n        let answer = skip.max(take);\n        known.insert(Rc::as_ptr(rc), answer);\n        answer\n    }\n\n    best(&root, &mut HashMap::new())\n}\n",
  "surplus": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Vraća višak kuće: za koliko podstablo vredi više kad ona sme da se\n    /// uzme. Usput sabira sve viškove, i taj zbir je odgovor.\n    fn surplus(spot: &Option<Rc<RefCell<TreeNode>>>, total: &mut i32) -> i32 {\n        let Some(node) = spot else { return 0 };\n        let node = node.borrow();\n        // Toliko se gubi kad deca zbog ove kuće moraju da se preskoče.\n        let lost = surplus(&node.left, total) + surplus(&node.right, total);\n        // Ako se gubi više nego što kuća vredi, ona se ne uzima.\n        let extra = (node.val - lost).max(0);\n        *total += extra;\n        extra\n    }\n\n    let mut total = 0;\n    surplus(&root, &mut total);\n    total\n}\n",
  "two_sums": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Vraća (najviše bez ove kuće, najviše sa njom).\n    fn sums(spot: &Option<Rc<RefCell<TreeNode>>>) -> (i32, i32) {\n        // Prazno mesto: nema šta ni da se preskoči ni da se uzme.\n        let Some(node) = spot else { return (0, 0) };\n        let node = node.borrow();\n        let (left_skip, left_take) = sums(&node.left);\n        let (right_skip, right_take) = sums(&node.right);\n        // Bez ove kuće: svako dete daje svoj bolji zbir.\n        let skip = left_skip.max(left_take) + right_skip.max(right_take);\n        // Sa njom: nijedno dete ne sme da bude uzeto.\n        let take = node.val + left_skip + right_skip;\n        (skip, take)\n    }\n\n    let (skip, take) = sums(&root);\n    skip.max(take)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_plan": 638.3,
    "memo": 1075.1,
    "two_sums": 129.4,
    "surplus": 137.8,
    "backward": 424.4
   },
   {
    "n": 30,
    "every_plan": 5223.9,
    "memo": 4297.5,
    "two_sums": 448.3,
    "surplus": 469.9,
    "backward": 988.7
   },
   {
    "n": 100,
    "every_plan": 62458.5,
    "memo": 11524.6,
    "two_sums": 1454.4,
    "surplus": 1591.6,
    "backward": 2570.2
   },
   {
    "n": 1000,
    "every_plan": 9440457.2,
    "memo": 128561.3,
    "two_sums": 14614.1,
    "surplus": 16260.9,
    "backward": 21853
   },
   {
    "n": 10000,
    "every_plan": null,
    "memo": 1417638.6,
    "two_sums": 146326.3,
    "surplus": 164761.5,
    "backward": 208804
   }
  ],
  "full": [
   {
    "n": 10,
    "every_plan": 300.2,
    "memo": 968.6,
    "two_sums": 78,
    "surplus": 80,
    "backward": 386.3
   },
   {
    "n": 30,
    "every_plan": 1666.8,
    "memo": 3454.2,
    "two_sums": 279.7,
    "surplus": 306.3,
    "backward": 722.8
   },
   {
    "n": 100,
    "every_plan": 12276.3,
    "memo": 10254.3,
    "two_sums": 917.3,
    "surplus": 964,
    "backward": 1839.6
   },
   {
    "n": 1000,
    "every_plan": 552717.2,
    "memo": 121396.1,
    "two_sums": 9006.8,
    "surplus": 9260.2,
    "backward": 15626.6
   },
   {
    "n": 10000,
    "every_plan": null,
    "memo": 1134390.2,
    "two_sums": 97296.8,
    "surplus": 103433.7,
    "backward": 155568.8
   }
  ],
  "chain": [
   {
    "n": 10,
    "every_plan": 2284.9,
    "memo": 918.7,
    "two_sums": 126.4,
    "surplus": 127.1,
    "backward": 352.4
   },
   {
    "n": 30,
    "every_plan": 31920418.8,
    "memo": 3442.7,
    "two_sums": 488.6,
    "surplus": 502.2,
    "backward": 877.4
   },
   {
    "n": 100,
    "every_plan": null,
    "memo": 9692.6,
    "two_sums": 1505.4,
    "surplus": 1616.3,
    "backward": 2186.6
   },
   {
    "n": 1000,
    "every_plan": null,
    "memo": 115226.5,
    "two_sums": 15214.1,
    "surplus": 16182.4,
    "backward": 18217.9
   },
   {
    "n": 10000,
    "every_plan": null,
    "memo": 1130996,
    "two_sums": 159663.3,
    "surplus": 170162.2,
    "backward": 178661.5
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "DP on trees",
     "dp-na-stablu.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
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
     "HashMap",
     "hashmap.html"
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
     "into_iter",
     "into-iter.html"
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
     "rev",
     "rev.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
