// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "explicit_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: čvor, pa levo, pa desno.\n    preorder: Vec<i32>,\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    let mut values = preorder.into_iter();\n    let mut order = inorder.into_iter().peekable();\n\n    // Prvi u preorderu je koren celog stabla.\n    let root = Rc::new(RefCell::new(TreeNode::new(values.next()?)));\n    let mut stack = vec![root.clone()];\n\n    for val in values {\n        let child = Rc::new(RefCell::new(TreeNode::new(val)));\n\n        // Kad je na vrhu baš onaj koji je na redu u inorderu, levo od\n        // njega je gotovo. Skida se, i pita se isto za sledećeg na vrhu.\n        let mut parent = None;\n        while let Some(top) = stack.last() {\n            if order.peek() != Some(&top.borrow().val) {\n                break;\n            }\n            parent = stack.pop();\n            order.next();\n        }\n\n        if let Some(parent) = parent {\n            // Nov čvor ide desno od poslednjeg koji je skinut.\n            parent.borrow_mut().right = Some(child.clone());\n        } else if let Some(top) = stack.last() {\n            // Niko nije skinut: vrh još čeka svoje levo podstablo.\n            top.borrow_mut().left = Some(child.clone());\n        }\n        stack.push(child);\n    }\n    Some(root)\n}\n",
  "position_table": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::ops::Range;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: čvor, pa levo, pa desno.\n    preorder: Vec<i32>,\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // `range` su mesta u inorderu koja pripadaju traženom podstablu.\n    fn build(\n        roots: &mut impl Iterator<Item = i32>,\n        places: &HashMap<i32, usize>,\n        range: Range<usize>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Bez ove provere bi prazno podstablo uzelo tuđ koren.\n        if range.is_empty() {\n            return None;\n        }\n\n        // Preorder se samo čita redom: sledeći broj je koren baš ovog\n        // podstabla.\n        let val = roots.next()?;\n        // Jedno čitanje tabele umesto prolaska kroz ceo isečak.\n        let middle = places[&val];\n\n        let mut node = TreeNode::new(val);\n        // Levo mora prvo, jer su brojevi za levo prvi i u preorderu.\n        node.left = build(roots, places, range.start..middle);\n        node.right = build(roots, places, middle + 1..range.end);\n        Some(Rc::new(RefCell::new(node)))\n    }\n\n    // Vrednosti su različite, pa svaka ima tačno jedno mesto.\n    let mut places = HashMap::with_capacity(inorder.len());\n    for (place, &val) in inorder.iter().enumerate() {\n        places.insert(val, place);\n    }\n    build(&mut preorder.into_iter(), &places, 0..inorder.len())\n}\n",
  "split_slices": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: čvor, pa levo, pa desno.\n    preorder: Vec<i32>,\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Oba isečka uvek opisuju isto podstablo, samo različitim redom.\n    fn build(\n        // Deo za ovo podstablo, isečen iz oba zapisa.\n        preorder: &[i32],\n        inorder: &[i32],\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Koren je prvi u preorderu. Prazan isečak je prazno podstablo, i\n        // tada ? odmah vraća None.\n        let (&val, rest) = preorder.split_first()?;\n\n        // Levo od korena je u inorderu celo levo podstablo, pa je mesto\n        // korena ujedno i broj čvorova u njemu.\n        let left_len = inorder.iter().position(|&x| x == val)?;\n\n        // Iza korena u preorderu prvo stoji celo levo podstablo, pa desno.\n        // Dužina je poznata, pa je poznato i gde se seče.\n        let (left_pre, right_pre) = rest.split_at(left_len);\n\n        let mut node = TreeNode::new(val);\n        node.left = build(left_pre, &inorder[..left_len]);\n        // Sam koren se u inorderu preskače.\n        node.right = build(right_pre, &inorder[left_len + 1..]);\n        Some(Rc::new(RefCell::new(node)))\n    }\n\n    build(&preorder, &inorder)\n}\n",
  "stop_value": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::iter::Peekable;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: čvor, pa levo, pa desno.\n    preorder: Vec<i32>,\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // `stop` je vrednost koja u inorderu stoji odmah iza ovog podstabla.\n    // None znači da iza njega nema ničega, nego se ide do kraja niza.\n    fn build(\n        roots: &mut impl Iterator<Item = i32>,\n        order: &mut Peekable<impl Iterator<Item = i32>>,\n        stop: Option<i32>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Na redu je granica, dakle u podstablu više nema nijednog čvora.\n        // Na kraju niza peek daje None, a to je baš granica celog stabla.\n        if order.peek().copied() == stop {\n            return None;\n        }\n\n        // Podstablo nije prazno, pa je sledeći iz preordera njegov koren.\n        let val = roots.next()?;\n\n        // Levo se gradi dok se u inorderu ne pojavi sam koren.\n        let left = build(roots, order, Some(val));\n        // Poziv je stao tačno pred korenom, i sada se koren preskače.\n        order.next();\n        // Desno ide do iste granice do koje ide i celo podstablo.\n        let right = build(roots, order, stop);\n\n        // Oba deteta su gotova, pa čvor nastaje odjednom, već povezan.\n        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))\n    }\n\n    build(\n        &mut preorder.into_iter(),\n        &mut inorder.into_iter().peekable(),\n        None,\n    )\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "split_slices": 79.4,
    "position_table": 154.1,
    "explicit_stack": 93,
    "stop_value": 82.6
   },
   {
    "n": 10,
    "split_slices": 424.2,
    "position_table": 799.9,
    "explicit_stack": 542.2,
    "stop_value": 439.1
   },
   {
    "n": 30,
    "split_slices": 1277.3,
    "position_table": 2438.9,
    "explicit_stack": 1486.2,
    "stop_value": 1182.1
   },
   {
    "n": 100,
    "split_slices": 4247,
    "position_table": 7646.8,
    "explicit_stack": 4831.6,
    "stop_value": 4028.6
   },
   {
    "n": 1000,
    "split_slices": 46078.2,
    "position_table": 83058.8,
    "explicit_stack": 44772.2,
    "stop_value": 42369.3
   },
   {
    "n": 3000,
    "split_slices": 128935.3,
    "position_table": 227856,
    "explicit_stack": 131565.5,
    "stop_value": 114552.3
   }
  ],
  "balanced": [
   {
    "n": 1,
    "split_slices": 81,
    "position_table": 154.6,
    "explicit_stack": 93.6,
    "stop_value": 83.1
   },
   {
    "n": 10,
    "split_slices": 370.7,
    "position_table": 727.3,
    "explicit_stack": 460.3,
    "stop_value": 373
   },
   {
    "n": 30,
    "split_slices": 1003,
    "position_table": 2187.6,
    "explicit_stack": 1286.7,
    "stop_value": 1033.5
   },
   {
    "n": 100,
    "split_slices": 3577,
    "position_table": 6843.3,
    "explicit_stack": 4043.9,
    "stop_value": 3435.8
   },
   {
    "n": 1000,
    "split_slices": 38559.4,
    "position_table": 66942.5,
    "explicit_stack": 37890.9,
    "stop_value": 36195.1
   },
   {
    "n": 3000,
    "split_slices": 104453.6,
    "position_table": 205765.7,
    "explicit_stack": 132297.2,
    "stop_value": 96062
   }
  ],
  "left": [
   {
    "n": 1,
    "split_slices": 80.4,
    "position_table": 154.3,
    "explicit_stack": 92.8,
    "stop_value": 83
   },
   {
    "n": 10,
    "split_slices": 391.2,
    "position_table": 719.4,
    "explicit_stack": 604.3,
    "stop_value": 379.5
   },
   {
    "n": 30,
    "split_slices": 1436.1,
    "position_table": 2338.6,
    "explicit_stack": 1384.3,
    "stop_value": 1174.2
   },
   {
    "n": 100,
    "split_slices": 7688.7,
    "position_table": 7715.1,
    "explicit_stack": 4197.4,
    "stop_value": 3999.4
   },
   {
    "n": 1000,
    "split_slices": 363312.3,
    "position_table": 75027.5,
    "explicit_stack": 35527.4,
    "stop_value": 45432
   },
   {
    "n": 3000,
    "split_slices": 2978621,
    "position_table": 233006.1,
    "explicit_stack": 103680.3,
    "stop_value": 147427.7
   }
  ],
  "right": [
   {
    "n": 1,
    "split_slices": 80.3,
    "position_table": 154.3,
    "explicit_stack": 92.9,
    "stop_value": 82.7
   },
   {
    "n": 10,
    "split_slices": 367.9,
    "position_table": 716.6,
    "explicit_stack": 391.4,
    "stop_value": 378.7
   },
   {
    "n": 30,
    "split_slices": 1180.1,
    "position_table": 2343.4,
    "explicit_stack": 1079.3,
    "stop_value": 1143.8
   },
   {
    "n": 100,
    "split_slices": 4051.9,
    "position_table": 7614.1,
    "explicit_stack": 3544.9,
    "stop_value": 4017.6
   },
   {
    "n": 1000,
    "split_slices": 45640.2,
    "position_table": 76149.9,
    "explicit_stack": 33049.9,
    "stop_value": 44744.9
   },
   {
    "n": 3000,
    "split_slices": 149765.7,
    "position_table": 271331.7,
    "explicit_stack": 97556.9,
    "stop_value": 128213.6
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree from traversals",
     "stablo-iz-obilazaka.html"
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
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "position",
     "position.html"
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
     "split_at",
     "split-at.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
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
