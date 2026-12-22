// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counted_tree": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {\n    // Zadati TreeNode nema polje za veličinu i ne može da se proširi, pa\n    // se pravi sopstveno stablo istog oblika.\n    struct Counted {\n        val: i32,\n        size: i32,\n        left: Option<Box<Counted>>,\n        right: Option<Box<Counted>>,\n    }\n\n    fn size(node: &Option<Box<Counted>>) -> i32 {\n        node.as_ref().map_or(0, |node| node.size)\n    }\n\n    // Prvo deca, pa roditelj: njegova veličina se računa iz njihovih.\n    fn counted(node: &Option<Rc<RefCell<TreeNode>>>) -> Option<Box<Counted>> {\n        let node = node.as_ref()?.borrow();\n        let (left, right) = (counted(&node.left), counted(&node.right));\n        Some(Box::new(Counted {\n            val: node.val,\n            size: size(&left) + 1 + size(&right),\n            left,\n            right,\n        }))\n    }\n\n    let tree = counted(&root);\n    let (mut spot, mut k) = (&tree, k);\n    while let Some(node) = spot {\n        // Redni broj ovog čvora u njegovom podstablu.\n        let rank = size(&node.left) + 1;\n        if k == rank {\n            return node.val;\n        }\n        if k < rank {\n            spot = &node.left;\n        } else {\n            // Preskače se sve levo i ovaj čvor, a da niko nije posećen.\n            k -= rank;\n            spot = &node.right;\n        }\n    }\n    unreachable!(\"k je od 1 do broja čvorova\")\n}\n",
  "full_walk": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {\n    fn write_down(node: &Option<Rc<RefCell<TreeNode>>>, sorted: &mut Vec<i32>) {\n        let Some(node) = node else { return };\n        let node = node.borrow();\n        // Levo je sve manje, a desno sve veće, pa niz nastaje već uređen.\n        write_down(&node.left, sorted);\n        sorted.push(node.val);\n        write_down(&node.right, sorted);\n    }\n\n    let mut sorted = Vec::new();\n    write_down(&root, &mut sorted);\n    // Zadatak broji od 1, a niz od 0.\n    sorted[k as usize - 1]\n}\n",
  "stop_at_k": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {\n    // Some znači da je odgovor nađen, a None da treba nastaviti dalje.\n    fn find(node: &Option<Rc<RefCell<TreeNode>>>, left: &mut i32) -> Option<i32> {\n        // Na praznom mestu nema koga da se broji.\n        let node = node.as_ref()?.borrow();\n        // Prvo sve manje. Ako je odgovor tamo, odmah se vraća naviše, a\n        // ovaj čvor i njegovo desno podstablo se ne diraju.\n        let found = find(&node.left, left);\n        if found.is_some() {\n            return found;\n        }\n        // Tek sada je na redu ovaj čvor.\n        *left -= 1;\n        if *left == 0 {\n            return Some(node.val);\n        }\n        find(&node.right, left)\n    }\n\n    let mut left = k;\n    find(&root, &mut left).expect(\"k je od 1 do broja čvorova\")\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "full_walk": 301.5,
    "stop_at_k": 72.1,
    "counted_tree": 428.6
   },
   {
    "n": 100,
    "full_walk": 1526.3,
    "stop_at_k": 640.2,
    "counted_tree": 5468.7
   },
   {
    "n": 1000,
    "full_walk": 21309.3,
    "stop_at_k": 5937.6,
    "counted_tree": 64538.6
   },
   {
    "n": 10000,
    "full_walk": 286580.5,
    "stop_at_k": 134488.9,
    "counted_tree": 716859.5
   }
  ],
  "first": [
   {
    "n": 10,
    "full_walk": 253.1,
    "stop_at_k": 27.9,
    "counted_tree": 419.6
   },
   {
    "n": 100,
    "full_walk": 1566.1,
    "stop_at_k": 72.6,
    "counted_tree": 5324.3
   },
   {
    "n": 1000,
    "full_walk": 21239.7,
    "stop_at_k": 68.7,
    "counted_tree": 62265.4
   },
   {
    "n": 10000,
    "full_walk": 288966.9,
    "stop_at_k": 77.8,
    "counted_tree": 714082.7
   }
  ],
  "last": [
   {
    "n": 10,
    "full_walk": 237,
    "stop_at_k": 104.6,
    "counted_tree": 420.8
   },
   {
    "n": 100,
    "full_walk": 1510.7,
    "stop_at_k": 1182.2,
    "counted_tree": 5422.6
   },
   {
    "n": 1000,
    "full_walk": 22036.1,
    "stop_at_k": 19635,
    "counted_tree": 64459.3
   },
   {
    "n": 10000,
    "full_walk": 287906,
    "stop_at_k": 268603.5,
    "counted_tree": 713662.3
   }
  ],
  "chain": [
   {
    "n": 10,
    "full_walk": 223.5,
    "stop_at_k": 59.5,
    "counted_tree": 350
   },
   {
    "n": 100,
    "full_walk": 1766.5,
    "stop_at_k": 780.1,
    "counted_tree": 6003.2
   },
   {
    "n": 1000,
    "full_walk": 18866.8,
    "stop_at_k": 10425.5,
    "counted_tree": 66960.2
   },
   {
    "n": 10000,
    "full_walk": 203273,
    "stop_at_k": 132050.9,
    "counted_tree": 679760.9
   }
  ],
  "changing": [
   {
    "n": 10,
    "query_walk": 71.2,
    "query_counted": 24.2,
    "change_plain": 31.7,
    "change_counted": 36.8
   },
   {
    "n": 100,
    "query_walk": 653.6,
    "query_counted": 105.6,
    "change_plain": 83.1,
    "change_counted": 87.2
   },
   {
    "n": 1000,
    "query_walk": 5930.8,
    "query_counted": 149.9,
    "change_plain": 96,
    "change_counted": 112.1
   },
   {
    "n": 10000,
    "query_walk": 139601.1,
    "query_counted": 166.1,
    "change_plain": 87.9,
    "change_counted": 118.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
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
     "Binary search tree",
     "binarno-stablo-pretrage.html"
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
