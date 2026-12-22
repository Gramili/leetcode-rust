// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_ends": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn zigzag_level_order(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    fn visit(spot: &Tree, depth: usize, rows: &mut Vec<VecDeque<i32>>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        if depth == rows.len() {\n            rows.push(VecDeque::new());\n        }\n        // Čvorovi uvek stižu sleva nadesno. Ko se dodaje na početak,\n        // gurne sve ranije iza sebe, pa red na kraju stoji obrnuto.\n        if depth % 2 == 1 {\n            rows[depth].push_front(node.val);\n        } else {\n            rows[depth].push_back(node.val);\n        }\n        visit(&node.left, depth + 1, rows);\n        visit(&node.right, depth + 1, rows);\n    }\n\n    let mut rows = Vec::new();\n    visit(&root, 0, &mut rows);\n    // Zadatak traži Vec. Početak se pri tome premešta na mesto 0.\n    rows.into_iter().map(Vec::from).collect()\n}\n",
  "by_index": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn zigzag_level_order(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Čvorovi jednog nivoa, uvek sleva nadesno.\n    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        let count = current.len();\n        // Ceo red postoji odmah, pa sme da se puni bilo kojim redosledom.\n        let mut level = vec![0; count];\n        let backwards = out.len() % 2 == 1;\n        for (i, node) in current.drain(..).enumerate() {\n            let node = node.borrow();\n            // Isti čvor, isto i, a mesto se broji od početka ili od kraja.\n            let at = if backwards { count - 1 - i } else { i };\n            level[at] = node.val;\n            // Deca uvek ulaze levo pa desno. Smer je samo stvar upisa.\n            next.extend(node.left.clone());\n            next.extend(node.right.clone());\n        }\n        out.push(level);\n        mem::swap(&mut current, &mut next);\n    }\n    out\n}\n",
  "reverse_after": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn zigzag_level_order(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Nivo koji se čita i nivo koji se skuplja, oba uvek sleva nadesno.\n    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        // Broj gotovih nivoa je dubina ovog: neparni idu zdesna nalevo.\n        let backwards = out.len() % 2 == 1;\n        let mut level = Vec::with_capacity(current.len());\n        for node in current.drain(..) {\n            let node = node.borrow();\n            // Dok se skuplja, smer se uopšte ne gleda.\n            level.push(node.val);\n            next.extend(node.left.clone());\n            next.extend(node.right.clone());\n        }\n        if backwards {\n            // Obrću se samo prepisani brojevi. Čvorovi u next ostaju\n            // uređeni sleva nadesno, kako i treba sledećem krugu.\n            level.reverse();\n        }\n        out.push(level);\n        mem::swap(&mut current, &mut next);\n    }\n    out\n}\n",
  "two_stacks": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn zigzag_level_order(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Nivo koji se čita. Na vrhu steka je onaj ko je sledeći.\n    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        let mut level = Vec::with_capacity(current.len());\n        let leftwards = out.len() % 2 == 1;\n        // Stek vraća obrnuto od ulaska, pa će sledeći nivo sam od sebe\n        // krenuti sa one strane na kojoj se ovaj završio.\n        while let Some(node) = current.pop() {\n            let node = node.borrow();\n            level.push(node.val);\n            // I deca moraju da menjaju redosled, inače bi braća na svakom\n            // drugom nivou ostala okrenuta.\n            let (first, second) = if leftwards {\n                (&node.right, &node.left)\n            } else {\n                (&node.left, &node.right)\n            };\n            next.extend(first.clone());\n            next.extend(second.clone());\n        }\n        out.push(level);\n        // Ispražnjen stek se puni iznova, pa se memorija ne zauzima opet.\n        mem::swap(&mut current, &mut next);\n    }\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "reverse_after": 216.3,
    "both_ends": 224.9,
    "by_index": 248.5,
    "two_stacks": 213.7
   },
   {
    "n": 10,
    "reverse_after": 527,
    "both_ends": 519.4,
    "by_index": 569,
    "two_stacks": 502.9
   },
   {
    "n": 30,
    "reverse_after": 1283.5,
    "both_ends": 1374.4,
    "by_index": 1275.1,
    "two_stacks": 1217.2
   },
   {
    "n": 100,
    "reverse_after": 3040.5,
    "both_ends": 3713.9,
    "by_index": 3144.1,
    "two_stacks": 2960.8
   },
   {
    "n": 1000,
    "reverse_after": 18640.8,
    "both_ends": 26541,
    "by_index": 17619.6,
    "two_stacks": 17440.2
   },
   {
    "n": 2000,
    "reverse_after": 33338.5,
    "both_ends": 47561.5,
    "by_index": 34111.3,
    "two_stacks": 33228.3
   }
  ],
  "full": [
   {
    "n": 3,
    "reverse_after": 186.4,
    "both_ends": 188.5,
    "by_index": 221.4,
    "two_stacks": 171.8
   },
   {
    "n": 10,
    "reverse_after": 368,
    "both_ends": 348.4,
    "by_index": 392,
    "two_stacks": 348.1
   },
   {
    "n": 30,
    "reverse_after": 850.7,
    "both_ends": 868.1,
    "by_index": 800.8,
    "two_stacks": 846.4
   },
   {
    "n": 100,
    "reverse_after": 1822.7,
    "both_ends": 2281.9,
    "by_index": 1897.7,
    "two_stacks": 1917.3
   },
   {
    "n": 1000,
    "reverse_after": 12285.5,
    "both_ends": 15869.4,
    "by_index": 11865.6,
    "two_stacks": 12413.5
   },
   {
    "n": 2000,
    "reverse_after": 23491.3,
    "both_ends": 29999.4,
    "by_index": 23004,
    "two_stacks": 24214.7
   }
  ],
  "chain": [
   {
    "n": 3,
    "reverse_after": 228.4,
    "both_ends": 234.3,
    "by_index": 264.8,
    "two_stacks": 220.7
   },
   {
    "n": 10,
    "reverse_after": 776.2,
    "both_ends": 936.4,
    "by_index": 834.7,
    "two_stacks": 751.9
   },
   {
    "n": 30,
    "reverse_after": 2229.4,
    "both_ends": 2593.7,
    "by_index": 2341.8,
    "two_stacks": 2071.3
   },
   {
    "n": 100,
    "reverse_after": 7039.3,
    "both_ends": 6998.6,
    "by_index": 7378.6,
    "two_stacks": 6769.2
   },
   {
    "n": 1000,
    "reverse_after": 57731.4,
    "both_ends": 75414.1,
    "by_index": 59735.5,
    "two_stacks": 54923.2
   },
   {
    "n": 2000,
    "reverse_after": 106580.3,
    "both_ends": 138323.5,
    "by_index": 107516.1,
    "two_stacks": 96430.9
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
     "Stack",
     "stek.html"
    ],
    [
     "Vec",
     "vec.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "extend",
     "extend.html"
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
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
