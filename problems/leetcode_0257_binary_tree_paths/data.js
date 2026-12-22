// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "join_values": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {\n    fn visit(node: &TreeNode, path: &mut Vec<i32>, paths: &mut Vec<String>) {\n        path.push(node.val);\n        if node.left.is_none() && node.right.is_none() {\n            // Svaki broj na putu ovde postaje poseban mali tekst.\n            let parts: Vec<String> = path.iter().map(i32::to_string).collect();\n            paths.push(parts.join(\"->\"));\n        }\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            visit(&child.borrow(), path, paths);\n        }\n        // Jedan čvor je jedan broj, pa je dovoljno skinuti poslednji.\n        path.pop();\n    }\n\n    let mut paths = Vec::new();\n    if let Some(root) = &root {\n        visit(&root.borrow(), &mut Vec::new(), &mut paths);\n    }\n    paths\n}\n",
  "shared_text": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {\n    /// `text` je na ulasku put do roditelja, i takav mora da ostane.\n    fn visit(node: &TreeNode, text: &mut String, paths: &mut Vec<String>) {\n        // Broj može da ima od jednog do četiri znaka. Zato se pamti\n        // dokle je tekst bio dug, umesto da se broji koliko skinuti.\n        let before = text.len();\n        if before > 0 {\n            text.push_str(\"->\");\n        }\n        text.push_str(&node.val.to_string());\n\n        if node.left.is_none() && node.right.is_none() {\n            // Jedina kopija puta, i to baš ona koja ide u rezultat.\n            paths.push(text.clone());\n        }\n        // List nema dece, pa kod njega petlja ne uradi ništa.\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            visit(&child.borrow(), text, paths);\n        }\n        // Odjednom se skidaju i strelica i sve cifre.\n        text.truncate(before);\n    }\n\n    let mut paths = Vec::new();\n    if let Some(root) = &root {\n        visit(&root.borrow(), &mut String::new(), &mut paths);\n    }\n    paths\n}\n",
  "text_copies": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {\n    /// `path` je ceo tekst do ovog čvora, i sa njim samim.\n    fn visit(node: &TreeNode, path: String, paths: &mut Vec<String>) {\n        if node.left.is_none() && node.right.is_none() {\n            // Tekst je već samo naš, pa ide u rezultat bez kopiranja.\n            paths.push(path);\n            return;\n        }\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            let child = child.borrow();\n            // Nov tekst za svako dete: sve odozgo se prepisuje ponovo.\n            visit(&child, format!(\"{path}->{}\", child.val), paths);\n        }\n    }\n\n    let mut paths = Vec::new();\n    if let Some(root) = &root {\n        let root = root.borrow();\n        visit(&root, root.val.to_string(), &mut paths);\n    }\n    paths\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "text_copies": 305.4,
    "join_values": 293.3,
    "shared_text": 248.7,
    "length_stack": 281.7,
    "write_macro": 292.4
   },
   {
    "n": 10,
    "text_copies": 1323.4,
    "join_values": 1096.7,
    "shared_text": 782.1,
    "length_stack": 884.2,
    "write_macro": 927.5
   },
   {
    "n": 30,
    "text_copies": 5392.6,
    "join_values": 4657.2,
    "shared_text": 2596.4,
    "length_stack": 2742.1,
    "write_macro": 2874
   },
   {
    "n": 100,
    "text_copies": 17019.3,
    "join_values": 18923.1,
    "shared_text": 7931.8,
    "length_stack": 8148.9,
    "write_macro": 9055.1
   }
  ],
  "balanced": [
   {
    "n": 3,
    "text_copies": 295.8,
    "join_values": 386.5,
    "shared_text": 284.8,
    "length_stack": 363.3,
    "write_macro": 374.6
   },
   {
    "n": 10,
    "text_copies": 1288.8,
    "join_values": 1196,
    "shared_text": 817.7,
    "length_stack": 872.7,
    "write_macro": 910
   },
   {
    "n": 30,
    "text_copies": 4494,
    "join_values": 4715.7,
    "shared_text": 2600.3,
    "length_stack": 2666.7,
    "write_macro": 2803.4
   },
   {
    "n": 100,
    "text_copies": 16389.7,
    "join_values": 15069.6,
    "shared_text": 7536.9,
    "length_stack": 7597.5,
    "write_macro": 9081.7
   }
  ],
  "chain": [
   {
    "n": 3,
    "text_copies": 338.7,
    "join_values": 281.3,
    "shared_text": 303.1,
    "length_stack": 324.8,
    "write_macro": 320.2
   },
   {
    "n": 10,
    "text_copies": 1455.4,
    "join_values": 789.2,
    "shared_text": 738.3,
    "length_stack": 788.5,
    "write_macro": 892.5
   },
   {
    "n": 30,
    "text_copies": 5470.3,
    "join_values": 2204.1,
    "shared_text": 1974.3,
    "length_stack": 1969.6,
    "write_macro": 2355.8
   },
   {
    "n": 100,
    "text_copies": 19603.2,
    "join_values": 7630.4,
    "shared_text": 4782.9,
    "length_stack": 4637.9,
    "write_macro": 5633.6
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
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
     "String",
     "string.html"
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
     "format!",
     "format.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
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
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
