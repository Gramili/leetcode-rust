// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bounds": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::fmt::Write;\nuse std::iter::Peekable;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        fn put(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut String) {\n            // Prazno mesto ne ostavlja nikakav trag u poruci.\n            if let Some(node) = spot {\n                let node = node.borrow();\n                write!(out, \"{},\", node.val).unwrap();\n                put(&node.left, out);\n                put(&node.right, out);\n            }\n        }\n\n        let mut out = String::new();\n        put(&root, &mut out);\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n        /// Čita podstablo u kom je sve manje od `upper`.\n        fn read<I>(vals: &mut Peekable<I>, upper: i32) -> Tree\n        where\n            I: Iterator<Item = i32>,\n        {\n            // Prevelika vrednost se ne uzima, nego ostaje za nekog višeg.\n            let val = vals.next_if(|&next| next < upper)?;\n            let mut node = TreeNode::new(val);\n            // Levo je sve manje od čvora, a desno važi ista granica kao za\n            // njega. Donja granica ne treba: manje je već otišlo levo.\n            node.left = read(vals, val);\n            node.right = read(vals, upper);\n            Some(Rc::new(RefCell::new(node)))\n        }\n\n        // Iza poslednjeg zareza je prazan deo; on nije broj, i tu je kraj.\n        let vals = data.split(',').map_while(|part| part.parse().ok());\n        read(&mut vals.peekable(), i32::MAX)\n    }\n}\n",
  "empty_marks": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        fn put(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut String) {\n            let Some(node) = spot else {\n                // I prazno mesto se piše: po njemu se zna gde grana staje.\n                out.push_str(\"#,\");\n                return;\n            };\n            let node = node.borrow();\n            // Upis pravo u tekst; u String uvek uspeva.\n            write!(out, \"{},\", node.val).unwrap();\n            put(&node.left, out);\n            put(&node.right, out);\n        }\n\n        let mut out = String::new();\n        put(&root, &mut out);\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n        // Vrednosti se nigde ne porede: oblik govore samo tarabe.\n        fn read<'a>(parts: &mut impl Iterator<Item = &'a str>) -> Tree {\n            // Taraba nije broj, pa parse vrati grešku, a upitnik None.\n            let val = parts.next()?.parse().ok()?;\n            let mut node = TreeNode::new(val);\n            node.left = read(parts);\n            node.right = read(parts);\n            Some(Rc::new(RefCell::new(node)))\n        }\n\n        read(&mut data.split(','))\n    }\n}\n",
  "two_bytes": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {\n        let mut out = String::new();\n        let mut stack = Vec::from_iter(root);\n        while let Some(node) = stack.pop() {\n            let node = node.borrow();\n            // Vrednost je najviše 10000, a 128 * 128 = 16384. Bajt manji od\n            // 128 je uvek ispravan znak, pa String ostaje ispravan.\n            out.push(char::from((node.val / 128) as u8));\n            out.push(char::from((node.val % 128) as u8));\n            // Desno prvo na stek, da bi levo prvo izašlo.\n            stack.extend(node.right.clone());\n            stack.extend(node.left.clone());\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {\n        let pairs = data.as_bytes().chunks_exact(2);\n        let mut vals = pairs.map(|p| i32::from(p[0]) * 128 + i32::from(p[1]));\n        let new = |val| Rc::new(RefCell::new(TreeNode::new(val)));\n\n        // Prazna poruka: upitnik odmah vraća prazno stablo.\n        let first = vals.next()?;\n        let root = new(first);\n        // Čvorovi koji još mogu da dobiju desno dete. Ka vrhu su sve manji.\n        let mut open = vec![(first, Rc::clone(&root))];\n        for val in vals {\n            let node = new(val);\n            // Svi manji od nove vrednosti su završeni.\n            let mut smaller = None;\n            while open.last().is_some_and(|&(top, _)| top < val) {\n                smaller = open.pop();\n            }\n            if let Some((_, parent)) = smaller {\n                // Poslednji skinuti je najviši od njih, i nova ide desno.\n                parent.borrow_mut().right = Some(Rc::clone(&node));\n            } else if let Some((_, parent)) = open.last() {\n                // Niko nije skinut: nova je manja od prethodne, pa ide levo.\n                parent.borrow_mut().left = Some(Rc::clone(&node));\n            }\n            open.push((val, node));\n        }\n        Some(root)\n    }\n}\n"
 },
 "bench": {
  "both": [
   {
    "n": 10,
    "empty_marks": 1743.6,
    "bounds": 1539.2,
    "two_bytes": 1046.5
   },
   {
    "n": 100,
    "empty_marks": 15104.6,
    "bounds": 15474.3,
    "two_bytes": 9192.8
   },
   {
    "n": 1000,
    "empty_marks": 159313.7,
    "bounds": 154352.9,
    "two_bytes": 69051.6
   },
   {
    "n": 10000,
    "empty_marks": 1535926.5,
    "bounds": 1370585.5,
    "two_bytes": 752537.9
   }
  ],
  "write": [
   {
    "n": 10,
    "empty_marks": 740.7,
    "bounds": 673.6,
    "two_bytes": 391.8
   },
   {
    "n": 100,
    "empty_marks": 5263.9,
    "bounds": 4986.4,
    "two_bytes": 2346.2
   },
   {
    "n": 1000,
    "empty_marks": 49316,
    "bounds": 48277.5,
    "two_bytes": 18632.6
   },
   {
    "n": 10000,
    "empty_marks": 488358.8,
    "bounds": 447765.4,
    "two_bytes": 183074.1
   }
  ],
  "read": [
   {
    "n": 10,
    "empty_marks": 921.9,
    "bounds": 868.5,
    "two_bytes": 642.6
   },
   {
    "n": 100,
    "empty_marks": 9861.7,
    "bounds": 9251.3,
    "two_bytes": 7272
   },
   {
    "n": 1000,
    "empty_marks": 97443,
    "bounds": 91146.3,
    "two_bytes": 51327.1
   },
   {
    "n": 10000,
    "empty_marks": 966032.2,
    "bounds": 915976,
    "two_bytes": 627135.2
   }
  ],
  "left": [
   {
    "n": 10,
    "empty_marks": 1548.8,
    "bounds": 1395.9,
    "two_bytes": 1068.8
   },
   {
    "n": 100,
    "empty_marks": 16054.2,
    "bounds": 14144.2,
    "two_bytes": 8565.1
   },
   {
    "n": 1000,
    "empty_marks": 147421,
    "bounds": 140133.1,
    "two_bytes": 71911.6
   },
   {
    "n": 10000,
    "empty_marks": 1505721.8,
    "bounds": 1376556.5,
    "two_bytes": 620867.4
   }
  ],
  "right": [
   {
    "n": 10,
    "empty_marks": 1616.8,
    "bounds": 1368.5,
    "two_bytes": 780.1
   },
   {
    "n": 100,
    "empty_marks": 14363.4,
    "bounds": 13608.8,
    "two_bytes": 7722
   },
   {
    "n": 1000,
    "empty_marks": 149385.5,
    "bounds": 139076.5,
    "two_bytes": 74624
   },
   {
    "n": 10000,
    "empty_marks": 1448332.5,
    "bounds": 1355081.5,
    "two_bytes": 682333.4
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
     "Monotonic stack",
     "monotoni-stek.html"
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
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Stack",
     "stek.html"
    ],
    [
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
     "peekable",
     "peekable.html"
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
