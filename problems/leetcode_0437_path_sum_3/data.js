// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_start": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {\n    /// Putevi koji počinju baš u ovom čvoru, a do njega je ostalo `rest`.\n    fn down(node: &Rc<RefCell<TreeNode>>, rest: i64) -> i32 {\n        let node = node.borrow();\n        let rest = rest - i64::from(node.val);\n        // Pogodak ne prekida silazak: niže može opet da bude nula.\n        let mut count = i32::from(rest == 0);\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            count += down(child, rest);\n        }\n        count\n    }\n\n    /// Svaki čvor podstabla je redom početak.\n    fn starts(node: &Rc<RefCell<TreeNode>>, target: i64) -> i32 {\n        let mut count = down(node, target);\n        let node = node.borrow();\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            // Novi početak traži ceo zbir, a ne ostatak.\n            count += starts(child, target);\n        }\n        count\n    }\n\n    root.map_or(0, |root| starts(&root, i64::from(target_sum)))\n}\n",
  "path_prefixes": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {\n    /// `above` su zbirovi od korena do svakog pretka, i nula na početku.\n    fn visit(node: &Rc<RefCell<TreeNode>>, target: i64, above: &mut Vec<i64>) -> i32 {\n        let node = node.borrow();\n        // Poslednji u nizu je zbir do roditelja.\n        let sum = above[above.len() - 1] + i64::from(node.val);\n        let wanted = sum - target;\n        // Svaki raniji zbir jednak traženom je početak jednog puta.\n        let mut count = above.iter().map(|&s| i32::from(s == wanted)).sum();\n        above.push(sum);\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            count += visit(child, target, above);\n        }\n        // Brat ne sme da vidi zbir iz ove grane.\n        above.pop();\n        count\n    }\n\n    root.map_or(0, |root| visit(&root, i64::from(target_sum), &mut vec![0]))\n}\n",
  "prefix_map": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::hash::{BuildHasherDefault, Hasher};\nuse std::rc::Rc;\n\npub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {\n    /// Heš jednog broja: množenje, pa gornja polovina siđe u donju.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i64(&mut self, sum: i64) {\n            let product = (sum as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i64\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n    /// Zbir od korena, i koliko predaka ga trenutno ima.\n    type Above = HashMap<i64, i32, BuildHasherDefault<Mix>>;\n\n    fn visit(node: &Rc<RefCell<TreeNode>>, sum: i64, target: i64, above: &mut Above) -> i32 {\n        let node = node.borrow();\n        let sum = sum + i64::from(node.val);\n        // Prvo pitanje, pa upis: za target 0 bi čvor inače našao sebe.\n        let mut count = above.get(&(sum - target)).copied().unwrap_or(0);\n        *above.entry(sum).or_insert(0) += 1;\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            count += visit(child, sum, target, above);\n        }\n        // Skidanje: brat ne sme da vidi zbir iz ove grane.\n        *above.get_mut(&sum).expect(\"upisan je gore\") -= 1;\n        count\n    }\n\n    // Mesta za prvih pedesetak zbirova odmah, da tabela ne raste od nule.\n    let mut above = Above::with_capacity_and_hasher(50, Default::default());\n    // Zbir pre korena: put sme da počne i u samom korenu.\n    above.insert(0, 1);\n    root.map_or(0, |root| visit(&root, 0, i64::from(target_sum), &mut above))\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_start": 402.9,
    "path_prefixes": 320.2,
    "prefix_map": 365.6,
    "std_hasher": 877.5
   },
   {
    "n": 30,
    "every_start": 1735.1,
    "path_prefixes": 826.1,
    "prefix_map": 1091.1,
    "std_hasher": 2572.6
   },
   {
    "n": 100,
    "every_start": 7238.7,
    "path_prefixes": 2595.8,
    "prefix_map": 3568.4,
    "std_hasher": 8557.4
   },
   {
    "n": 1000,
    "every_start": 107499.2,
    "path_prefixes": 26543.5,
    "prefix_map": 31808.2,
    "std_hasher": 80555.4
   }
  ],
  "balanced": [
   {
    "n": 10,
    "every_start": 240,
    "path_prefixes": 229.9,
    "prefix_map": 328.7,
    "std_hasher": 866.1
   },
   {
    "n": 30,
    "every_start": 844.5,
    "path_prefixes": 523.9,
    "prefix_map": 1008.2,
    "std_hasher": 2455.6
   },
   {
    "n": 100,
    "every_start": 4231.8,
    "path_prefixes": 1745.1,
    "prefix_map": 3503.9,
    "std_hasher": 8562
   },
   {
    "n": 1000,
    "every_start": 50730.1,
    "path_prefixes": 15484.4,
    "prefix_map": 26787.4,
    "std_hasher": 73570.8
   }
  ],
  "chain": [
   {
    "n": 10,
    "every_start": 589.9,
    "path_prefixes": 379.4,
    "prefix_map": 363.8,
    "std_hasher": 850.8
   },
   {
    "n": 30,
    "every_start": 4157.3,
    "path_prefixes": 969.2,
    "prefix_map": 1054,
    "std_hasher": 2518.2
   },
   {
    "n": 100,
    "every_start": 35620.8,
    "path_prefixes": 4476.4,
    "prefix_map": 3670.4,
    "std_hasher": 9031
   },
   {
    "n": 1000,
    "every_start": 4667276.7,
    "path_prefixes": 205757.6,
    "prefix_map": 33870.9,
    "std_hasher": 87353.5
   }
  ],
  "zeros": [
   {
    "n": 10,
    "every_start": 581.6,
    "path_prefixes": 371.8,
    "prefix_map": 331.9,
    "std_hasher": 833.9
   },
   {
    "n": 30,
    "every_start": 4178,
    "path_prefixes": 963.2,
    "prefix_map": 811.7,
    "std_hasher": 2289.5
   },
   {
    "n": 100,
    "every_start": 35503.5,
    "path_prefixes": 4410.7,
    "prefix_map": 2541.4,
    "std_hasher": 7297.6
   },
   {
    "n": 1000,
    "every_start": 4667411.2,
    "path_prefixes": 205897.3,
    "prefix_map": 25197.2,
    "std_hasher": 72244.7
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "entry",
     "entry.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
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
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
