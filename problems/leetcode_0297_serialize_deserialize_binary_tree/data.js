// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "levels": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        let mut out = String::new();\n        // U redu su mesta, dakle i prazna.\n        let mut waiting = VecDeque::from([root]);\n        while let Some(spot) = waiting.pop_front() {\n            if let Some(node) = spot {\n                let node = node.borrow();\n                // Upis pravo u tekst; u String uvek uspeva.\n                write!(out, \"{},\", node.val).unwrap();\n                waiting.push_back(node.left.clone());\n                waiting.push_back(node.right.clone());\n            } else {\n                out.push_str(\"#,\");\n            }\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        fn node(part: &str) -> Option<Rc<RefCell<TreeNode>>> {\n            let val = part.parse().ok()?;\n            Some(Rc::new(RefCell::new(TreeNode::new(val))))\n        }\n\n        let mut parts = data.split(',');\n        let root = node(parts.next()?)?;\n        // Čvorovi čija deca još nisu pročitana, istim redom kao u poruci.\n        let mut waiting = VecDeque::from([root.clone()]);\n        while let Some(parent) = waiting.pop_front() {\n            // Sledeća dva dela su uvek njegova: prvo levo, pa desno.\n            let left = node(parts.next()?);\n            let right = node(parts.next()?);\n            waiting.extend(left.clone());\n            waiting.extend(right.clone());\n            let mut parent = parent.borrow_mut();\n            parent.left = left;\n            parent.right = right;\n        }\n        Some(root)\n    }\n}\n",
  "one_char": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n// Vrednosti su od -1000, a broj znaka ne može da bude negativan.\nconst SHIFT: i32 = 1000;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        let mut out = String::new();\n        let mut stack = Vec::from_iter(root);\n        while let Some(node) = stack.pop() {\n            let node = node.borrow();\n            let has_left = u32::from(node.left.is_some());\n            let has_right = u32::from(node.right.is_some());\n            // Najviše 2000 * 4 + 3 = 8003, i svaki takav broj je znak.\n            let val = (node.val + SHIFT) as u32;\n            let code = val * 4 + has_left * 2 + has_right;\n            out.push(char::from_u32(code).expect(\"vrednost do 1000\"));\n            // Desno prvo na stek, da bi levo prvo izašlo.\n            stack.extend(node.right.clone());\n            stack.extend(node.left.clone());\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        // Gotova podstabla koja još nemaju roditelja.\n        let mut done = Vec::new();\n        for c in data.chars().rev() {\n            let code = u32::from(c);\n            let mut node = TreeNode::new((code / 4) as i32 - SHIFT);\n            // Od kraja je desno pročitano pre levog, pa je levo na vrhu.\n            if code & 2 != 0 {\n                node.left = done.pop();\n            }\n            if code & 1 != 0 {\n                node.right = done.pop();\n            }\n            done.push(Rc::new(RefCell::new(node)));\n        }\n        // Prva u poruci je bila vrednost korena, pa je on ostao poslednji.\n        done.pop()\n    }\n}\n",
  "preorder": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        fn put(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut String) {\n            let Some(node) = spot else {\n                // I prazno mesto se piše: po njemu se zna gde grana staje.\n                out.push_str(\"#,\");\n                return;\n            };\n            let node = node.borrow();\n            // Upis pravo u tekst; u String uvek uspeva.\n            write!(out, \"{},\", node.val).unwrap();\n            put(&node.left, out);\n            put(&node.right, out);\n        }\n\n        let mut out = String::new();\n        put(&root, &mut out);\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n        // Svi pozivi troše isti iterator, pa niko ne mora da zna gde je\n        // čije podstablo počelo.\n        fn read<'a>(parts: &mut impl Iterator<Item = &'a str>) -> Tree {\n            // Taraba nije broj, pa parse vrati grešku, a upitnik None.\n            let val = parts.next()?.parse().ok()?;\n            let mut node = TreeNode::new(val);\n            // Isti redosled kao pri pisanju: prvo levo, pa desno.\n            node.left = read(parts);\n            node.right = read(parts);\n            Some(Rc::new(RefCell::new(node)))\n        }\n\n        read(&mut data.split(','))\n    }\n}\n"
 },
 "bench": {
  "both": [
   {
    "n": 10,
    "preorder": 1549.9,
    "levels": 2060.2,
    "one_char": 811.7
   },
   {
    "n": 100,
    "preorder": 13582.4,
    "levels": 16503.8,
    "one_char": 6400.2
   },
   {
    "n": 1000,
    "preorder": 134103.2,
    "levels": 147354.5,
    "one_char": 63180
   },
   {
    "n": 10000,
    "preorder": 1325397.2,
    "levels": 1535525.4,
    "one_char": 595791.6
   }
  ],
  "write": [
   {
    "n": 10,
    "preorder": 683.8,
    "levels": 953.1,
    "one_char": 357.8
   },
   {
    "n": 100,
    "preorder": 5347.4,
    "levels": 6764.7,
    "one_char": 2313.9
   },
   {
    "n": 1000,
    "preorder": 46283.8,
    "levels": 68086.2,
    "one_char": 21720.6
   },
   {
    "n": 10000,
    "preorder": 537565.3,
    "levels": 688790,
    "one_char": 178551.5
   }
  ],
  "read": [
   {
    "n": 10,
    "preorder": 835.3,
    "levels": 1074.8,
    "one_char": 446.5
   },
   {
    "n": 100,
    "preorder": 8902.6,
    "levels": 10812,
    "one_char": 5714.6
   },
   {
    "n": 1000,
    "preorder": 86668,
    "levels": 104961.2,
    "one_char": 54537.1
   },
   {
    "n": 10000,
    "preorder": 872533.4,
    "levels": 1018334,
    "one_char": 471107.7
   }
  ],
  "chain": [
   {
    "n": 10,
    "preorder": 1503.9,
    "levels": 1816.2,
    "one_char": 761.9
   },
   {
    "n": 100,
    "preorder": 14128.1,
    "levels": 15356.7,
    "one_char": 6217
   },
   {
    "n": 1000,
    "preorder": 141510.3,
    "levels": 151124,
    "one_char": 69251.9
   },
   {
    "n": 10000,
    "preorder": 1379605.4,
    "levels": 1532787.6,
    "one_char": 687532.9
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
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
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
     "Serialization",
     "serijalizacija.html"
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
     "String",
     "string.html"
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
     "char::from",
     "char-from.html"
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
     "format!",
     "format.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "parse",
     "parse.html"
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
     "split",
     "split.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
