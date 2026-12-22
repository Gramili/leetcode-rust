// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "explicit_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n    // Redom: levo, pa desno, pa čvor.\n    postorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Otpozadi je postorder: koren, desno, levo.\n    let mut values = postorder.into_iter().rev();\n    let mut order = inorder.into_iter().rev().peekable();\n\n    let root = Rc::new(RefCell::new(TreeNode::new(values.next()?)));\n    let mut stack = vec![root.clone()];\n\n    for val in values {\n        let child = Rc::new(RefCell::new(TreeNode::new(val)));\n\n        // Kad je na vrhu baš onaj koji je na redu u inorderu, desno od\n        // njega je gotovo. Skida se, i pita se isto za sledećeg na vrhu.\n        let mut parent = None;\n        while let Some(top) = stack.last() {\n            if order.peek() != Some(&top.borrow().val) {\n                break;\n            }\n            parent = stack.pop();\n            order.next();\n        }\n\n        if let Some(parent) = parent {\n            // Nov čvor ide levo od poslednjeg koji je skinut.\n            parent.borrow_mut().left = Some(child.clone());\n        } else if let Some(top) = stack.last() {\n            // Niko nije skinut: vrh još čeka svoje desno podstablo.\n            top.borrow_mut().right = Some(child.clone());\n        }\n        stack.push(child);\n    }\n    Some(root)\n}\n",
  "position_table": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::ops::Range;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n    // Redom: levo, pa desno, pa čvor.\n    mut postorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // `range` su mesta u inorderu koja pripadaju traženom podstablu.\n    fn build(\n        roots: &mut Vec<i32>,\n        places: &HashMap<i32, usize>,\n        range: Range<usize>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Bez ove provere bi prazno podstablo uzelo tuđ koren.\n        if range.is_empty() {\n            return None;\n        }\n\n        // Na kraju niza je uvek koren podstabla koje je na redu. Kad se\n        // uzme, na kraju ostaje koren sledećeg.\n        let val = roots.pop()?;\n        let middle = places[&val];\n\n        let mut node = TreeNode::new(val);\n        // Ispred korena je u postorderu desno podstablo, a tek ispred njega\n        // levo. Zato desno mora prvo da uzme svoje brojeve sa kraja.\n        node.right = build(roots, places, middle + 1..range.end);\n        node.left = build(roots, places, range.start..middle);\n        Some(Rc::new(RefCell::new(node)))\n    }\n\n    // Vrednosti su različite, pa svaka ima tačno jedno mesto.\n    let mut places = HashMap::with_capacity(inorder.len());\n    for (place, &val) in inorder.iter().enumerate() {\n        places.insert(val, place);\n    }\n    build(&mut postorder, &places, 0..inorder.len())\n}\n",
  "ready_subtrees": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n    // Redom: levo, pa desno, pa čvor.\n    postorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    /// Gotovo podstablo koje još nema roditelja.\n    struct Ready {\n        // Prvo mesto koje zauzima u inorderu, i prvo mesto iza njega.\n        start: usize,\n        end: usize,\n        node: Rc<RefCell<TreeNode>>,\n    }\n\n    let mut places = HashMap::with_capacity(inorder.len());\n    for (place, &val) in inorder.iter().enumerate() {\n        places.insert(val, place);\n    }\n    let mut stack: Vec<Ready> = Vec::new();\n\n    for val in postorder {\n        let place = places[&val];\n        // Dok nema dece, čvor u inorderu zauzima samo svoje mesto.\n        let (mut start, mut end) = (place, place + 1);\n        let mut node = TreeNode::new(val);\n\n        // Desno dete je završeno poslednje, pa je na vrhu. Prepoznaje se\n        // po tome što u inorderu počinje odmah iza čvora.\n        if stack.last().is_some_and(|top| top.start == place + 1) {\n            let right = stack.pop()?;\n            end = right.end;\n            node.right = Some(right.node);\n        }\n        // Levo dete je ispod njega, i završava se tačno ispred čvora.\n        if stack.last().is_some_and(|top| top.end == place) {\n            let left = stack.pop()?;\n            start = left.start;\n            node.left = Some(left.node);\n        }\n\n        let node = Rc::new(RefCell::new(node));\n        stack.push(Ready { start, end, node });\n    }\n\n    // Koren je poslednji u postorderu i pokupio je sve ostale.\n    stack.pop().map(|ready| ready.node)\n}\n",
  "split_slices": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n    // Redom: levo, pa desno, pa čvor.\n    postorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Oba isečka uvek opisuju isto podstablo, samo različitim redom.\n    fn build(\n        // Deo za ovo podstablo, isečen iz oba zapisa.\n        inorder: &[i32],\n        postorder: &[i32],\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Koren se zapisuje posle oba podstabla, pa stoji na kraju. Prazan\n        // isečak je prazno podstablo, i tada ? odmah vraća None.\n        let (&val, rest) = postorder.split_last()?;\n\n        // Koliko je brojeva levo od korena, toliko čvorova ima levo\n        // podstablo.\n        let left_len = inorder.iter().position(|&x| x == val)?;\n\n        // Ostatak postordera je celo levo podstablo, pa celo desno. Oba\n        // niza se zato seku na istoj dužini, od početka.\n        let (left_post, right_post) = rest.split_at(left_len);\n\n        let mut node = TreeNode::new(val);\n        node.left = build(&inorder[..left_len], left_post);\n        // Sam koren se u inorderu preskače.\n        node.right = build(&inorder[left_len + 1..], right_post);\n        Some(Rc::new(RefCell::new(node)))\n    }\n\n    build(&inorder, &postorder)\n}\n",
  "stop_value": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::iter::Peekable;\nuse std::rc::Rc;\n\npub fn build_tree(\n    // Redom: levo, pa čvor, pa desno.\n    inorder: Vec<i32>,\n    // Redom: levo, pa desno, pa čvor.\n    postorder: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Nizovi se čitaju otpozadi, pa je `stop` vrednost koja u inorderu\n    // stoji tik ispred ovog podstabla. None znači da ispred nema ničega.\n    fn build(\n        roots: &mut impl Iterator<Item = i32>,\n        order: &mut Peekable<impl Iterator<Item = i32>>,\n        stop: Option<i32>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Na redu je granica, dakle u podstablu više nema nijednog čvora.\n        // Kad se niz potroši, peek daje None: to je granica celog stabla.\n        if order.peek().copied() == stop {\n            return None;\n        }\n\n        // Podstablo nije prazno, pa je sledeći otpozadi njegov koren.\n        let val = roots.next()?;\n\n        // Otpozadi iza korena dolazi desno podstablo. Gradi se dok se u\n        // inorderu ne pojavi sam koren.\n        let right = build(roots, order, Some(val));\n        // Poziv je stao tačno kod korena, i sada se koren preskače.\n        order.next();\n        // Levo ide do iste granice do koje ide i celo podstablo.\n        let left = build(roots, order, stop);\n\n        // Oba deteta su gotova, pa čvor nastaje odjednom, već povezan.\n        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))\n    }\n\n    build(\n        &mut postorder.into_iter().rev(),\n        &mut inorder.into_iter().rev().peekable(),\n        None,\n    )\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "split_slices": 90.3,
    "position_table": 151.4,
    "ready_subtrees": 179.1,
    "explicit_stack": 94.9,
    "stop_value": 87.3
   },
   {
    "n": 10,
    "split_slices": 447,
    "position_table": 790.5,
    "ready_subtrees": 824.5,
    "explicit_stack": 545.6,
    "stop_value": 436.4
   },
   {
    "n": 30,
    "split_slices": 1308.3,
    "position_table": 2448.4,
    "ready_subtrees": 2594.2,
    "explicit_stack": 1494,
    "stop_value": 1268.6
   },
   {
    "n": 100,
    "split_slices": 4447.6,
    "position_table": 7802.6,
    "ready_subtrees": 8026.4,
    "explicit_stack": 4817.4,
    "stop_value": 4239.6
   },
   {
    "n": 1000,
    "split_slices": 46571.3,
    "position_table": 77312.3,
    "ready_subtrees": 78621.3,
    "explicit_stack": 44397.7,
    "stop_value": 39394.9
   },
   {
    "n": 3000,
    "split_slices": 146852.3,
    "position_table": 228829.1,
    "ready_subtrees": 237277.2,
    "explicit_stack": 130560.4,
    "stop_value": 116889.9
   }
  ],
  "balanced": [
   {
    "n": 1,
    "split_slices": 91.5,
    "position_table": 153.5,
    "ready_subtrees": 176.8,
    "explicit_stack": 94.6,
    "stop_value": 87.6
   },
   {
    "n": 10,
    "split_slices": 379.6,
    "position_table": 738.5,
    "ready_subtrees": 754.6,
    "explicit_stack": 458.4,
    "stop_value": 360.1
   },
   {
    "n": 30,
    "split_slices": 1080.1,
    "position_table": 2244,
    "ready_subtrees": 2253,
    "explicit_stack": 1235.6,
    "stop_value": 1004.1
   },
   {
    "n": 100,
    "split_slices": 3459.2,
    "position_table": 7095,
    "ready_subtrees": 7288.6,
    "explicit_stack": 3972.5,
    "stop_value": 3495.1
   },
   {
    "n": 1000,
    "split_slices": 39400.2,
    "position_table": 69841,
    "ready_subtrees": 70084.7,
    "explicit_stack": 37482.3,
    "stop_value": 32358.2
   },
   {
    "n": 3000,
    "split_slices": 124213.6,
    "position_table": 206585.3,
    "ready_subtrees": 229237.9,
    "explicit_stack": 110451.1,
    "stop_value": 97063.4
   }
  ],
  "left": [
   {
    "n": 1,
    "split_slices": 90.4,
    "position_table": 153.5,
    "ready_subtrees": 178.3,
    "explicit_stack": 96.1,
    "stop_value": 88
   },
   {
    "n": 10,
    "split_slices": 385.3,
    "position_table": 719.3,
    "ready_subtrees": 744.3,
    "explicit_stack": 389.4,
    "stop_value": 363.8
   },
   {
    "n": 30,
    "split_slices": 1494,
    "position_table": 2387.8,
    "ready_subtrees": 2181.4,
    "explicit_stack": 1105.6,
    "stop_value": 1156.9
   },
   {
    "n": 100,
    "split_slices": 7654,
    "position_table": 7753.6,
    "ready_subtrees": 6722.9,
    "explicit_stack": 3556.6,
    "stop_value": 4105.8
   },
   {
    "n": 1000,
    "split_slices": 364398.7,
    "position_table": 75401.6,
    "ready_subtrees": 73853.6,
    "explicit_stack": 34723.1,
    "stop_value": 44243.7
   },
   {
    "n": 3000,
    "split_slices": 2989795.5,
    "position_table": 236320.9,
    "ready_subtrees": 200900.4,
    "explicit_stack": 99122.5,
    "stop_value": 125338.7
   }
  ],
  "right": [
   {
    "n": 1,
    "split_slices": 90.9,
    "position_table": 153.2,
    "ready_subtrees": 178.5,
    "explicit_stack": 95.8,
    "stop_value": 89
   },
   {
    "n": 10,
    "split_slices": 362.8,
    "position_table": 718.8,
    "ready_subtrees": 749.3,
    "explicit_stack": 588.5,
    "stop_value": 382.8
   },
   {
    "n": 30,
    "split_slices": 1181.6,
    "position_table": 2366.6,
    "ready_subtrees": 2165.7,
    "explicit_stack": 1375.9,
    "stop_value": 1191.1
   },
   {
    "n": 100,
    "split_slices": 4120.1,
    "position_table": 7663.1,
    "ready_subtrees": 6724.5,
    "explicit_stack": 4171.6,
    "stop_value": 4099.5
   },
   {
    "n": 1000,
    "split_slices": 43587.9,
    "position_table": 75356.7,
    "ready_subtrees": 73255,
    "explicit_stack": 35449.6,
    "stop_value": 46144.8
   },
   {
    "n": 3000,
    "split_slices": 148711.6,
    "position_table": 232785.8,
    "ready_subtrees": 203824.2,
    "explicit_stack": 102477.8,
    "stop_value": 148515.2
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
     "Symmetry",
     "simetrija.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
     "rev",
     "rev.html"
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
