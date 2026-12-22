// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recursion": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn upside_down_binary_tree(\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    fn flip(node: Rc<RefCell<TreeNode>>) -> Rc<RefCell<TreeNode>> {\n        // Bez levog deteta je ovo dno leve grane: ono postaje novi koren.\n        let Some(left) = node.borrow_mut().left.take() else {\n            return node;\n        };\n        // Ispod levog deteta se sve okrene pre ovog čvora.\n        let new_root = flip(Rc::clone(&left));\n        // Levo dete je sada najniži čvor na desnoj ivici novog stabla.\n        // Brat mu postaje levo dete, a roditelj desno.\n        let mut child = left.borrow_mut();\n        child.left = node.borrow_mut().right.take();\n        child.right = Some(node);\n        drop(child);\n        new_root\n    }\n\n    root.map(flip)\n}\n",
  "reverse_in_place": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn upside_down_binary_tree(\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Okrenuti deo, gore u starom stablu, a dole u novom.\n    let mut done: Option<Rc<RefCell<TreeNode>>> = None;\n    // Desni sin poslednjeg okrenutog: čeka da postane levo dete.\n    let mut waiting: Option<Rc<RefCell<TreeNode>>> = None;\n    let mut current = root;\n\n    while let Some(node) = current {\n        let mut open = node.borrow_mut();\n        // Ostatak grane se odmah sačuva, pre nego što se veze prepišu.\n        current = open.left.take();\n        let own_right = open.right.take();\n        open.left = waiting.take();\n        open.right = done.take();\n        waiting = own_right;\n        drop(open);\n        // Ovaj čvor je sada koren okrenutog dela.\n        done = Some(node);\n    }\n    done\n}\n",
  "spine_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn upside_down_binary_tree(\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Prvi prolaz: čvorovi leve grane, a veze naniže se odmah skidaju.\n    let mut spine = Vec::new();\n    let mut at = root;\n    while let Some(node) = at {\n        at = node.borrow_mut().left.take();\n        spine.push(node);\n    }\n    // Drugi prolaz, odozdo naviše: svako dete dobija roditeljevog desnog\n    // sina levo, a samog roditelja desno. Odozgo ne bi išlo, jer bi dete\n    // izgubilo svog desnog sina pre nego što ga preda svom detetu.\n    for pair in spine.windows(2).rev() {\n        let (parent, child) = (&pair[0], &pair[1]);\n        let mut open = child.borrow_mut();\n        open.left = parent.borrow_mut().right.take();\n        open.right = Some(Rc::clone(parent));\n    }\n    // Dno leve grane je novi koren.\n    spine.pop()\n}\n"
 },
 "bench": {
  "full": [
   {
    "n": 3,
    "recursion": 25.9,
    "spine_stack": 51.6,
    "reverse_in_place": 13.9
   },
   {
    "n": 5,
    "recursion": 48.4,
    "spine_stack": 108.2,
    "reverse_in_place": 26.9
   },
   {
    "n": 10,
    "recursion": 104.2,
    "spine_stack": 197.3,
    "reverse_in_place": 63.4
   },
   {
    "n": 30,
    "recursion": 343.4,
    "spine_stack": 455.4,
    "reverse_in_place": 227.3
   },
   {
    "n": 100,
    "recursion": 1060.1,
    "spine_stack": 1375.9,
    "reverse_in_place": 639.8
   },
   {
    "n": 1000,
    "recursion": 13966.5,
    "spine_stack": 14162.2,
    "reverse_in_place": 5591.1
   },
   {
    "n": 3000,
    "recursion": 59955.5,
    "spine_stack": 44677.3,
    "reverse_in_place": 22799.7
   }
  ],
  "random": [
   {
    "n": 3,
    "recursion": 26.6,
    "spine_stack": 50.9,
    "reverse_in_place": 14
   },
   {
    "n": 5,
    "recursion": 42.8,
    "spine_stack": 109.3,
    "reverse_in_place": 21.3
   },
   {
    "n": 10,
    "recursion": 98.4,
    "spine_stack": 195.5,
    "reverse_in_place": 54.4
   },
   {
    "n": 30,
    "recursion": 324,
    "spine_stack": 466.3,
    "reverse_in_place": 232.6
   },
   {
    "n": 100,
    "recursion": 1082.4,
    "spine_stack": 1429.9,
    "reverse_in_place": 690.2
   },
   {
    "n": 1000,
    "recursion": 13789.7,
    "spine_stack": 13560.5,
    "reverse_in_place": 6449.5
   },
   {
    "n": 3000,
    "recursion": 53140.2,
    "spine_stack": 42900.4,
    "reverse_in_place": 18984.6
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Reversing a linked list",
     "obrtanje-povezane-liste.html"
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
     "take",
     "take.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
