// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap_shape": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_array_to_bst(\n    // Strogo rastući niz.\n    nums: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Koren je mesto 0, a deca mesta at su 2 · at + 1 i 2 · at + 2.\n    // Mesta od 0 do count - 1 postoje, a sva ostala su prazna.\n    fn build(\n        at: usize,\n        count: usize,\n        values: &mut impl Iterator<Item = i32>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        if at >= count {\n            return None;\n        }\n        // Levo podstablo prvo uzme svoje vrednosti, i to najmanje...\n        let left = build(2 * at + 1, count, values);\n        // ...zatim ovaj čvor uzima prvu slobodnu...\n        let val = values.next()?;\n        // ...a desno podstablo dobija ono što je posle nje.\n        let right = build(2 * at + 2, count, values);\n        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))\n    }\n\n    build(0, nums.len(), &mut nums.into_iter())\n}\n",
  "range_queue": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn sorted_array_to_bst(\n    // Strogo rastući niz.\n    nums: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Nov čvor sa srednjom vrednošću isečka; za prazan isečak nema čvora.\n    let middle_node = |values: &[i32]| {\n        let &val = values.get(values.len() / 2)?;\n        Some(Rc::new(RefCell::new(TreeNode::new(val))))\n    };\n\n    let root = middle_node(&nums)?;\n    // Čvorovi koji već postoje, ali još nemaju decu, uz isečak koji im\n    // pripada. Najstariji je prvi na redu.\n    let mut waiting = VecDeque::from([(root.clone(), &nums[..])]);\n\n    while let Some((parent, values)) = waiting.pop_front() {\n        let middle = values.len() / 2;\n        let (left, right) = (&values[..middle], &values[middle + 1..]);\n\n        let mut parent = parent.borrow_mut();\n        parent.left = middle_node(left);\n        parent.right = middle_node(right);\n        // Deca staju na kraj reda. Prazno mesto je None, pa ga extend\n        // preskoči.\n        waiting.extend(parent.left.clone().map(|child| (child, left)));\n        waiting.extend(parent.right.clone().map(|child| (child, right)));\n    }\n    Some(root)\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_array_to_bst(\n    // Strogo rastući niz.\n    nums: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Isečak je par (adresa, dužina), pa se brojevi nigde ne kopiraju.\n    fn build(values: &[i32]) -> Option<Rc<RefCell<TreeNode>>> {\n        // Za paran broj elemenata ovo je desni od dva srednja.\n        let (left, rest) = values.split_at(values.len() / 2);\n        // Prvi u desnoj polovini je koren, a ostalo ide desno od njega.\n        // Za prazan isečak nema prvog, i upitnik odmah vraća None.\n        let (&val, right) = rest.split_first()?;\n\n        // Oba dela su manja od celog i razlikuju se najviše za jedan.\n        Some(Rc::new(RefCell::new(TreeNode {\n            val,\n            left: build(left),\n            right: build(right),\n        })))\n    }\n\n    build(&nums)\n}\n",
  "right_edge": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_array_to_bst(\n    // Strogo rastući niz.\n    nums: Vec<i32>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Čvor na desnoj ivici, sa visinom levog dela i celog podstabla.\n    struct Spot {\n        node: Rc<RefCell<TreeNode>>,\n        left: usize,\n        height: usize,\n    }\n\n    // Desna ivica od korena naniže. Sve levo od nje je završeno i više se\n    // ne gleda.\n    let mut edge: Vec<Spot> = Vec::new();\n\n    for val in nums {\n        // Novi broj je najveći do sada, pa mu je mesto skroz desno.\n        let node = Rc::new(RefCell::new(TreeNode::new(val)));\n        if let Some(last) = edge.last() {\n            last.node.borrow_mut().right = Some(node.clone());\n        }\n        edge.push(Spot {\n            node,\n            left: 0,\n            height: 1,\n        });\n\n        // Od novog čvora naviše: svako iznad je porastao za jedan, sve dok\n        // se neko ne nagne previše.\n        for at in (1..edge.len()).rev() {\n            let (left, height) = (edge[at - 1].left, edge[at].height);\n            if height <= left + 1 {\n                edge[at - 1].height = height + 1;\n                continue;\n            }\n            // Desno je dva nivoa dublje. Rotacija: desno dete ide gore, a\n            // nagnuti čvor postaje njegovo levo dete.\n            let low = edge.remove(at - 1).node;\n            let high = &mut edge[at - 1];\n            low.borrow_mut().right = high.node.borrow_mut().left.take();\n            high.node.borrow_mut().left = Some(low);\n            high.left = left + 1;\n            // Onaj ko je držao nagnuti čvor sada drži novi vrh.\n            let high = high.node.clone();\n            if at >= 2 {\n                edge[at - 2].node.borrow_mut().right = Some(high);\n            }\n            // Visina ovog dela je opet kao pre dodavanja, pa iznad nema\n            // nikakve promene.\n            break;\n        }\n    }\n    edge.into_iter().next().map(|top| top.node)\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 1,
    "right_edge": 77.1,
    "range_queue": 96,
    "heap_shape": 54.9,
    "recursive": 53
   },
   {
    "n": 3,
    "right_edge": 159.2,
    "range_queue": 242.4,
    "heap_shape": 116.5,
    "recursive": 117.5
   },
   {
    "n": 10,
    "right_edge": 683.8,
    "range_queue": 661.3,
    "heap_shape": 399.5,
    "recursive": 407.8
   },
   {
    "n": 30,
    "right_edge": 2182.3,
    "range_queue": 2486.7,
    "heap_shape": 1465.4,
    "recursive": 1517.4
   },
   {
    "n": 100,
    "right_edge": 7417.2,
    "range_queue": 7821.8,
    "heap_shape": 5105.6,
    "recursive": 5223.5
   },
   {
    "n": 1000,
    "right_edge": 67044.4,
    "range_queue": 68918.6,
    "heap_shape": 50052.1,
    "recursive": 52366.6
   },
   {
    "n": 10000,
    "right_edge": 742708.5,
    "range_queue": 624818.6,
    "heap_shape": 498543.6,
    "recursive": 509516.3
   },
   {
    "n": 100000,
    "right_edge": 7252595,
    "range_queue": 5690112,
    "heap_shape": 5536259,
    "recursive": 5556652
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree rotation",
     "rotacija-stabla.html"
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
     "Array",
     "niz.html"
    ],
    [
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
    [
     "Binary tree",
     "binarno-stablo.html"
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
     "extend",
     "extend.html"
    ],
    [
     "get",
     "get.html"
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
     "take",
     "take.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
