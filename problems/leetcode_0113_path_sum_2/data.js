// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {\n    /// `path` je put do roditelja, a `rest` koliko još treba sabrati.\n    fn visit(\n        node: &Rc<RefCell<TreeNode>>,\n        rest: i32,\n        path: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        path.push(node.val);\n\n        if rest == 0 && node.left.is_none() && node.right.is_none() {\n            // Tek ovde nastaje nov niz, i dug je tačno koliko treba.\n            found.push(path.clone());\n        }\n        // List nema dece, pa kod njega petlja ne uradi ništa.\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            visit(child, rest, path, found);\n        }\n        // Posle ovoga je put isti kao pre poziva, i brat može da nastavi.\n        path.pop();\n    }\n\n    let mut found = Vec::new();\n    if let Some(root) = &root {\n        visit(root, target_sum, &mut Vec::new(), &mut found);\n    }\n    found\n}\n",
  "depth_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {\n    // Čvor koji čeka, broj njegovih predaka i koliko još treba sabrati.\n    let mut stack = Vec::new();\n    stack.extend(root.map(|root| (root, 0, target_sum)));\n    let mut path = Vec::new();\n    let mut found = Vec::new();\n\n    while let Some((node, depth, rest)) = stack.pop() {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        // U nizu je put do prethodnog čvora. Prvih depth brojeva su preci\n        // i ovog čvora, a sve iza toga je iz grane koja je gotova.\n        path.truncate(depth);\n        path.push(node.val);\n\n        if rest == 0 && node.left.is_none() && node.right.is_none() {\n            found.push(path.clone());\n        }\n        // Levo dete ide poslednje, da bi bilo na vrhu.\n        for child in [&node.right, &node.left].into_iter().flatten() {\n            stack.push((child.clone(), depth + 1, rest));\n        }\n    }\n    found\n}\n",
  "parent_links": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {\n    // Posećeni čvorovi: vrednost, i mesto roditelja u ovom istom nizu.\n    let mut visited: Vec<(i32, usize)> = Vec::new();\n    // Čvor koji čeka, mesto njegovog roditelja i koliko još treba sabrati.\n    let mut stack = Vec::new();\n    // Koren nema roditelja. Broj koji ne postoji u nizu kasnije prekida\n    // penjanje.\n    stack.extend(root.map(|root| (root, usize::MAX, target_sum)));\n    let mut found = Vec::new();\n\n    while let Some((node, parent, rest)) = stack.pop() {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        let here = visited.len();\n        visited.push((node.val, parent));\n\n        if rest == 0 && node.left.is_none() && node.right.is_none() {\n            let mut path = Vec::new();\n            let mut at = here;\n            // Od lista naviše, dok get ne kaže da takvog mesta nema.\n            while let Some(&(val, parent)) = visited.get(at) {\n                path.push(val);\n                at = parent;\n            }\n            // Skupljeno je od lista ka korenu, a traži se obrnuto.\n            path.reverse();\n            found.push(path);\n        }\n        // Levo dete ide poslednje, da bi bilo na vrhu.\n        for child in [&node.right, &node.left].into_iter().flatten() {\n            stack.push((child.clone(), here, rest));\n        }\n    }\n    found\n}\n",
  "path_copies": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {\n    /// `above` je put do roditelja, a `rest` koliko još treba sabrati.\n    fn visit(node: &Rc<RefCell<TreeNode>>, above: &[i32], rest: i32, found: &mut Vec<Vec<i32>>) {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        // Nov niz za svaki čvor, i za one ispod kojih ničega nema.\n        let path = [above, &[node.val]].concat();\n        if node.left.is_none() && node.right.is_none() {\n            if rest == 0 {\n                // Niz je već samo naš, pa ide u rezultat bez kopiranja.\n                found.push(path);\n            }\n            return;\n        }\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            visit(child, &path, rest, found);\n        }\n    }\n\n    let mut found = Vec::new();\n    if let Some(root) = &root {\n        visit(root, &[], target_sum, &mut found);\n    }\n    found\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 10,
    "path_copies": 390.1,
    "parent_links": 332.3,
    "depth_stack": 304.8,
    "backtracking": 250.7
   },
   {
    "n": 100,
    "path_copies": 3995.4,
    "parent_links": 2472.6,
    "depth_stack": 2282.9,
    "backtracking": 2099.6
   },
   {
    "n": 1000,
    "path_copies": 42308.1,
    "parent_links": 21735.5,
    "depth_stack": 20207,
    "backtracking": 20329.7
   },
   {
    "n": 5000,
    "path_copies": 216585.4,
    "parent_links": 107132.6,
    "depth_stack": 102453.5,
    "backtracking": 101032.2
   }
  ],
  "all": [
   {
    "n": 10,
    "path_copies": 406,
    "parent_links": 609.7,
    "depth_stack": 416.5,
    "backtracking": 334.6
   },
   {
    "n": 100,
    "path_copies": 4188.2,
    "parent_links": 7288.5,
    "depth_stack": 3967.9,
    "backtracking": 3462.7
   },
   {
    "n": 1000,
    "path_copies": 38221.4,
    "parent_links": 97802.9,
    "depth_stack": 37243.6,
    "backtracking": 29953
   },
   {
    "n": 5000,
    "path_copies": 192584.5,
    "parent_links": 434100.8,
    "depth_stack": 170489.8,
    "backtracking": 145891.4
   }
  ],
  "deep": [
   {
    "n": 10,
    "path_copies": 411.5,
    "parent_links": 615.7,
    "depth_stack": 396.7,
    "backtracking": 344.1
   },
   {
    "n": 100,
    "path_copies": 4920.8,
    "parent_links": 9842.4,
    "depth_stack": 3495.5,
    "backtracking": 3480.8
   },
   {
    "n": 1000,
    "path_copies": 178355.8,
    "parent_links": 478101.8,
    "depth_stack": 105267,
    "backtracking": 106047.2
   },
   {
    "n": 5000,
    "path_copies": 4212110.3,
    "parent_links": 7821022.9,
    "depth_stack": 1560341.8,
    "backtracking": 1573836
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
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
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
