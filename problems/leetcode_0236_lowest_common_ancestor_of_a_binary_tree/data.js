// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "one_path": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    let (p, q) = (p?.borrow().val, q?.borrow().val);\n    // Čvorovi od korena do tekućeg.\n    let mut path: Vec<Rc<RefCell<TreeNode>>> = Vec::new();\n    // Desna deca koja čekaju, i uz svako broj njegovih predaka.\n    let mut waiting: Vec<(Rc<RefCell<TreeNode>>, usize)> = Vec::new();\n    // Koliko članova puta su preci prvog nađenog. None: još nije nađen.\n    let mut shared: Option<usize> = None;\n\n    let mut node = root?;\n    loop {\n        let val = node.borrow().val;\n        let (left, right) = (node.borrow().left.clone(), node.borrow().right.clone());\n        path.push(node);\n        if val == p || val == q {\n            match shared {\n                // Drugi je nađen: poslednji zajednički je odgovor.\n                Some(count) => return Some(path.swap_remove(count - 1)),\n                // Prvi je nađen: zasad je zajednički ceo put, i on sam.\n                None => shared = Some(path.len()),\n            }\n        }\n        node = match (left, right) {\n            // Levo odmah, a desno, ako ga ima, čeka svoj red.\n            (Some(left), right) => {\n                waiting.extend(right.map(|right| (right, path.len())));\n                left\n            }\n            (None, Some(right)) => right,\n            // Grana je gotova. Put se skrati na pretke sledećeg čvora.\n            (None, None) => {\n                let (next, depth) = waiting.pop()?;\n                path.truncate(depth);\n                // Skinuto više nije zajedničko, i nikad se ne vraća.\n                shared = shared.map(|count| count.min(depth));\n                next\n            }\n        };\n    }\n}\n",
  "parent_map": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::{HashMap, HashSet};\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    let (p, q, root) = (p?, q?, root?);\n    let (p_val, q_val) = (p.borrow().val, q.borrow().val);\n\n    // Vrednosti su različite, pa vrednost može da bude ključ.\n    let mut parent: HashMap<i32, Rc<RefCell<TreeNode>>> = HashMap::new();\n    let mut missing = 2;\n    let mut waiting = vec![root];\n    while let Some(node) = waiting.pop() {\n        let inner = node.borrow();\n        if inner.val == p_val || inner.val == q_val {\n            missing -= 1;\n            // Put naviše je za oba već upisan, ostatak stabla ne treba.\n            if missing == 0 {\n                break;\n            }\n        }\n        for child in [&inner.right, &inner.left].into_iter().flatten() {\n            parent.insert(child.borrow().val, Rc::clone(&node));\n            waiting.push(Rc::clone(child));\n        }\n    }\n\n    // Svi preci od p, zajedno sa njim. Samo koren nema roditelja.\n    let mut above_p = HashSet::from([p_val]);\n    let mut val = p_val;\n    while let Some(up) = parent.get(&val) {\n        val = up.borrow().val;\n        above_p.insert(val);\n    }\n    // Prvi predak od q koji je i predak od p je najniži takav.\n    let mut node = q;\n    while !above_p.contains(&node.borrow().val) {\n        let up = Rc::clone(parent.get(&node.borrow().val)?);\n        node = up;\n    }\n    Some(node)\n}\n",
  "two_reports": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn lowest_common_ancestor(\n    root: Option<Rc<RefCell<TreeNode>>>,\n    p: Option<Rc<RefCell<TreeNode>>>,\n    q: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Javlja naviše: None ako ispod nema nijednog, p ili q ako je tu samo\n    // jedan, a zajedničkog pretka ako su tu oba.\n    fn report(spot: &Tree, p: i32, q: i32) -> Tree {\n        let node = spot.as_ref()?;\n        let inner = node.borrow();\n        if inner.val == p || inner.val == q {\n            // Ispod se ne gleda. Ako je drugi tu, ovaj čvor je odgovor; ako\n            // nije, javiće ga neko drugi, jer sigurno postoji.\n            return Some(Rc::clone(node));\n        }\n        let left = report(&inner.left, p, q);\n        let right = report(&inner.right, p, q);\n        match (left, right) {\n            // Dva javljanja: p i q su sa različitih strana ovog čvora.\n            (Some(_), Some(_)) => Some(Rc::clone(node)),\n            // Najviše jedno: prosledi ga naviše bez izmene.\n            (found, None) | (None, found) => found,\n        }\n    }\n\n    report(&root, p?.borrow().val, q?.borrow().val)\n}\n"
 },
 "bench": {
  "left": [
   {
    "n": 10,
    "two_reports": 68.8,
    "parent_map": 620.5,
    "one_path": 127.4
   },
   {
    "n": 100,
    "two_reports": 827,
    "parent_map": 1473.5,
    "one_path": 343.2
   },
   {
    "n": 1000,
    "two_reports": 9178.9,
    "parent_map": 6152.1,
    "one_path": 1121.5
   },
   {
    "n": 10000,
    "two_reports": 157942.5,
    "parent_map": 52119.3,
    "one_path": 7691.9
   },
   {
    "n": 100000,
    "two_reports": 2480486.6,
    "parent_map": 521397.7,
    "one_path": 96367.6
   }
  ],
  "apart": [
   {
    "n": 10,
    "two_reports": 95.9,
    "parent_map": 922.9,
    "one_path": 163.6
   },
   {
    "n": 100,
    "two_reports": 808.6,
    "parent_map": 6248,
    "one_path": 974.9
   },
   {
    "n": 1000,
    "two_reports": 9201.7,
    "parent_map": 51297.2,
    "one_path": 8509.6
   },
   {
    "n": 10000,
    "two_reports": 155437.4,
    "parent_map": 637113.9,
    "one_path": 109322.1
   },
   {
    "n": 100000,
    "two_reports": 2741433.4,
    "parent_map": 10699302,
    "one_path": 1919597.9
   }
  ],
  "under": [
   {
    "n": 10,
    "two_reports": 67.5,
    "parent_map": 776.2,
    "one_path": 137.8
   },
   {
    "n": 100,
    "two_reports": 772,
    "parent_map": 4201.5,
    "one_path": 726
   },
   {
    "n": 1000,
    "two_reports": 9147.8,
    "parent_map": 34630,
    "one_path": 5731.5
   },
   {
    "n": 10000,
    "two_reports": 153938.7,
    "parent_map": 424703.5,
    "one_path": 73032
   },
   {
    "n": 100000,
    "two_reports": 2495122.3,
    "parent_map": 6601059.1,
    "one_path": 1178932.7
   }
  ],
  "chain": [
   {
    "n": 10,
    "two_reports": 46.8,
    "parent_map": 906.4,
    "one_path": 203
   },
   {
    "n": 100,
    "two_reports": 287.4,
    "parent_map": 8415.2,
    "one_path": 789.3
   },
   {
    "n": 1000,
    "two_reports": 3014.4,
    "parent_map": 89715.9,
    "one_path": 6524.5
   },
   {
    "n": 10000,
    "two_reports": 57791.3,
    "parent_map": 1095493.9,
    "one_path": 113747.7
   },
   {
    "n": 100000,
    "two_reports": 852138.1,
    "parent_map": 19521304.9,
    "one_path": 2301524.8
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
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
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
     "HashSet",
     "hashset.html"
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
     "extend",
     "extend.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
