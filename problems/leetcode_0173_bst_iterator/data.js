// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_first": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub struct BSTIterator {\n    // Sve vrednosti, već uređene.\n    values: Vec<i32>,\n    // Mesto prve koja još nije vraćena.\n    next: usize,\n}\n\nimpl BSTIterator {\n    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {\n        // Levo, čvor, desno: u stablu pretrage je to rastući redosled.\n        fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {\n            if let Some(node) = spot {\n                let node = node.borrow();\n                visit(&node.left, out);\n                out.push(node.val);\n                visit(&node.right, out);\n            }\n        }\n        // Ovde se uradi sav posao, i onaj koji možda nikome ne zatreba.\n        let mut values = Vec::new();\n        visit(&root, &mut values);\n        BSTIterator { values, next: 0 }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        // Stablo se više ne gleda.\n        let value = self.values[self.next];\n        self.next += 1;\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.next < self.values.len()\n    }\n}\n",
  "from_root": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub struct BSTIterator {\n    root: Option<Rc<RefCell<TreeNode>>>,\n    // Sledeća vrednost, nađena unapred da bi has_next bio besplatan.\n    upcoming: Option<i32>,\n}\n\nimpl BSTIterator {\n    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {\n        let mut iterator = BSTIterator {\n            root,\n            upcoming: None,\n        };\n        iterator.upcoming = iterator.smallest_above(None);\n        iterator\n    }\n\n    /// Najmanja vrednost veća od last. Za None je to najmanja u stablu.\n    fn smallest_above(&self, last: Option<i32>) -> Option<i32> {\n        let mut best = None;\n        let mut spot = self.root.clone();\n        while let Some(node) = spot {\n            let node = node.borrow();\n            // None je manje od svakog Some, pa poseban slučaj ne treba.\n            if Some(node.val) > last {\n                // Kandidat. Bolji, dakle manji, može da bude samo levo.\n                best = Some(node.val);\n                spot = node.left.clone();\n            } else {\n                // Već vraćen, a sa njim i sve levo od njega.\n                spot = node.right.clone();\n            }\n        }\n        best\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.upcoming.expect(\"next samo kad ima još\");\n        self.upcoming = self.smallest_above(Some(value));\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.upcoming.is_some()\n    }\n}\n",
  "left_path": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub struct BSTIterator {\n    // Čvorovi koji čekaju da se vrate. Na vrhu je najmanji, a svaki\n    // ispod njega je njegov predak, dakle veći.\n    stack: Vec<Rc<RefCell<TreeNode>>>,\n}\n\nimpl BSTIterator {\n    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {\n        let mut iterator = BSTIterator { stack: Vec::new() };\n        // Samo do najmanjeg. Ostatak stabla se još i ne dodiruje.\n        iterator.push_left(root);\n        iterator\n    }\n\n    /// Od datog mesta ide levo dokle može, i sve usput ostavlja na steku.\n    fn push_left(&mut self, mut spot: Option<Rc<RefCell<TreeNode>>>) {\n        while let Some(node) = spot {\n            // Kopira se veza, a ne podstablo.\n            spot = node.borrow().left.clone();\n            self.stack.push(node);\n        }\n    }\n\n    // LeetCode traži goli broj i obećava da ga ima kad god zove next.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        Iterator::next(self).expect(\"next se zove samo kad ima sledećeg\")\n    }\n\n    pub fn has_next(&self) -> bool {\n        !self.stack.is_empty()\n    }\n}\n\n// Pravi Rust iterator. Zbog njega rade for, take, zip i collect.\nimpl Iterator for BSTIterator {\n    type Item = i32;\n\n    fn next(&mut self) -> Option<i32> {\n        // Prazan stek: upitnik odmah vraća None.\n        let node = self.stack.pop()?;\n        let node = node.borrow();\n        // Odmah posle ovog čvora dolazi najmanji iz desnog podstabla.\n        // Ako ga nema, sledeći već čeka na vrhu steka.\n        if node.right.is_some() {\n            self.push_left(node.right.clone());\n        }\n        Some(node.val)\n    }\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub struct BSTIterator {\n    // Čvor od kog obilazak nastavlja. Sve ostalo piše u stablu.\n    current: Option<Rc<RefCell<TreeNode>>>,\n}\n\nimpl BSTIterator {\n    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {\n        BSTIterator { current: root }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        loop {\n            let node = self.current.take().expect(\"ima još vrednosti\");\n            let left = node.borrow().left.clone();\n            if let Some(left) = left {\n                // Prethodnik: najdesniji čvor levog podstabla. Staje se i\n                // na niti, inače bi petlja krenula ukrug.\n                let mut last = left.clone();\n                loop {\n                    let next = last.borrow().right.clone();\n                    match next {\n                        Some(to) if !Rc::ptr_eq(&to, &node) => last = to,\n                        _ => break,\n                    }\n                }\n                if last.borrow().right.is_none() {\n                    // Prvi dolazak: ostavi nit ka ovom čvoru i siđi levo.\n                    last.borrow_mut().right = Some(node);\n                    self.current = Some(left);\n                    continue;\n                }\n                // Drugi dolazak: levo je sve vraćeno, nit više ne treba.\n                last.borrow_mut().right = None;\n            }\n            // Desno je dete, nit ka čvoru koji čeka, ili kraj.\n            let node = node.borrow();\n            self.current = node.right.clone();\n            return node.val;\n        }\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.current.is_some()\n    }\n}\n\n// Ako pozivalac odustane na pola, u stablu su ostale niti, a sa njima i\n// krug. Zato se obilazak ovde dovrši: svaka nit se usput obriše.\nimpl Drop for BSTIterator {\n    fn drop(&mut self) {\n        while self.has_next() {\n            self.next();\n        }\n    }\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 10,
    "all_first": 348,
    "left_path": 244.7,
    "morris": 288.4,
    "from_root": 327.6
   },
   {
    "n": 100,
    "all_first": 2246.6,
    "left_path": 2251.5,
    "morris": 3374.8,
    "from_root": 6292.6
   },
   {
    "n": 1000,
    "all_first": 18754,
    "left_path": 21539.7,
    "morris": 33362.6,
    "from_root": 78030.6
   },
   {
    "n": 10000,
    "all_first": 183205.8,
    "left_path": 209353.7,
    "morris": 330927,
    "from_root": 922349.5
   },
   {
    "n": 100000,
    "all_first": 1930971.7,
    "left_path": 2130708.3,
    "morris": 3395659.5,
    "from_root": 10724312
   }
  ],
  "first": [
   {
    "n": 10,
    "all_first": 327.7,
    "left_path": 183.8,
    "morris": 290,
    "from_root": 194.9
   },
   {
    "n": 100,
    "all_first": 1978.5,
    "left_path": 313.6,
    "morris": 3109.9,
    "from_root": 360.5
   },
   {
    "n": 1000,
    "all_first": 15794.5,
    "left_path": 437.9,
    "morris": 31356.4,
    "from_root": 481.1
   },
   {
    "n": 10000,
    "all_first": 151696.5,
    "left_path": 989.3,
    "morris": 317072,
    "from_root": 956.4
   },
   {
    "n": 100000,
    "all_first": 1619646.5,
    "left_path": 2688.8,
    "morris": 3219493.5,
    "from_root": 2298.8
   }
  ],
  "new": [
   {
    "n": 10,
    "all_first": 306.3,
    "left_path": 71.3,
    "morris": 279.3,
    "from_root": 36.1
   },
   {
    "n": 100,
    "all_first": 1909.3,
    "left_path": 144.1,
    "morris": 3094.3,
    "from_root": 84.1
   },
   {
    "n": 1000,
    "all_first": 15734.9,
    "left_path": 277.1,
    "morris": 31217.6,
    "from_root": 180.4
   },
   {
    "n": 10000,
    "all_first": 150541.4,
    "left_path": 799.2,
    "morris": 310728.2,
    "from_root": 636.3
   },
   {
    "n": 100000,
    "all_first": 1619209.8,
    "left_path": 2485.2,
    "morris": 3230039,
    "from_root": 1844.8
   }
  ],
  "chain": [
   {
    "n": 10,
    "all_first": 288.6,
    "left_path": 304,
    "morris": 323,
    "from_root": 341.1
   },
   {
    "n": 100,
    "all_first": 2510.3,
    "left_path": 1785.4,
    "morris": 3281.4,
    "from_root": 17639.8
   },
   {
    "n": 1000,
    "all_first": 22321.8,
    "left_path": 13402.8,
    "morris": 32490.8,
    "from_root": 1731774.3
   },
   {
    "n": 10000,
    "all_first": 256917.1,
    "left_path": 164872.5,
    "morris": 318817.9,
    "from_root": 306474693.7
   },
   {
    "n": 100000,
    "all_first": 2857244.5,
    "left_path": 1483008.2,
    "morris": 2982987,
    "from_root": null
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
    ],
    [
     "Stack",
     "stek.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Morris traversal",
     "morisov-obilazak.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree successor",
     "sledbenik-u-stablu.html"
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
     "Drop",
     "drop.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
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
