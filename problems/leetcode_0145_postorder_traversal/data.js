// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flagged_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    // Par (čvor, deca su gotova). Na vrhu je ono što dolazi prvo.\n    let mut stack: Vec<(Rc<RefCell<TreeNode>>, bool)> = Vec::new();\n    if let Some(root) = root {\n        stack.push((root, false));\n    }\n\n    while let Some((node, expanded)) = stack.pop() {\n        if expanded {\n            // Drugi put na vrhu: sve ispod njega je već zapisano.\n            out.push(node.borrow().val);\n            continue;\n        }\n        // Prvi put: čvor se vraća na stek sa oznakom, a iznad njega deca.\n        // Što uđe poslednje, izlazi prvo, pa levo ide na sam vrh.\n        let (left, right) = {\n            let inner = node.borrow();\n            (inner.left.clone(), inner.right.clone())\n        };\n        stack.push((node, true));\n        if let Some(right) = right {\n            stack.push((right, false));\n        }\n        if let Some(left) = left {\n            stack.push((left, false));\n        }\n    }\n    out\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    // Privremeni koren kome je celo stablo levo podstablo. Bez njega bi\n    // ostala nezapisana desna ivica pravog korena.\n    let dummy = Rc::new(RefCell::new(TreeNode::new(0)));\n    dummy.borrow_mut().left = root;\n    let mut current = Some(dummy.clone());\n\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            // Levo nema ničega, pa se samo ide desno: pravim detetom ili\n            // niti nazad do pretka.\n            current = node.borrow().right.clone();\n            continue;\n        };\n\n        // Prethodnik: najdesniji čvor levog podstabla.\n        let mut last = left.clone();\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno; ptr_eq poredi adrese, ne vrednosti.\n                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,\n                // Drugi dolazak: levo podstablo je obiđeno. Nit se briše,\n                // pa ivica od levog deteta do prethodnika ide u rezultat.\n                Some(_) => {\n                    last.borrow_mut().right = None;\n                    let start = out.len();\n                    let mut step = Some(left);\n                    while let Some(edge) = step {\n                        out.push(edge.borrow().val);\n                        step = edge.borrow().right.clone();\n                    }\n                    // Ivica je pročitana odozgo, a treba odozdo: donji\n                    // čvorovi su deca gornjih.\n                    out[start..].reverse();\n                    current = node.borrow().right.clone();\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    // Kad nestane privremeni koren, nestaje i vlasnik koji je on držao.\n    out\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    // Pomoćna funkcija prima mesto u kom čvor možda stoji, pa nijedan Rc\n    // ne mora da se kopira, i brojači vlasnika se ne diraju.\n    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {\n        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n\n        // Prvo celo levo podstablo...\n        visit(&node.left, out);\n        // ...pa celo desno...\n        visit(&node.right, out);\n        // ...a čvor tek kad su oba deteta gotova.\n        out.push(node.val);\n    }\n\n    // Jedan zajednički niz za sve pozive, da se brojevi ne prepisuju.\n    let mut out = Vec::new();\n    visit(&root, &mut out);\n    out\n}\n",
  "reversed_preorder": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    // Podstabla koja čekaju; prazan koren daje prazan stek.\n    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n\n    // Isto kao preorder, samo sa zamenjenim stranama: čvor, desno, levo.\n    // Pročitan od kraja, taj niz je tačno levo, desno, čvor.\n    while let Some(node) = stack.pop() {\n        let node = node.borrow();\n        out.push(node.val);\n        // Levo ulazi prvo, pa izlazi poslednje: desno se obiđe pre njega.\n        if let Some(left) = node.left.clone() {\n            stack.push(left);\n        }\n        if let Some(right) = node.right.clone() {\n            stack.push(right);\n        }\n    }\n\n    // Jedan prolaz kroz gotov niz, zamena parova sa oba kraja.\n    out.reverse();\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursive": 73.4,
    "reversed_preorder": 108.2,
    "flagged_stack": 124.8,
    "morris": 160.1
   },
   {
    "n": 10,
    "recursive": 253.2,
    "reversed_preorder": 301.9,
    "flagged_stack": 455.8,
    "morris": 461.4
   },
   {
    "n": 30,
    "recursive": 673.4,
    "reversed_preorder": 714.3,
    "flagged_stack": 1078.2,
    "morris": 1223.7
   },
   {
    "n": 100,
    "recursive": 1878.3,
    "reversed_preorder": 1866.6,
    "flagged_stack": 2929.7,
    "morris": 3713.1
   },
   {
    "n": 1000,
    "recursive": 16481,
    "reversed_preorder": 14656.6,
    "flagged_stack": 22816.8,
    "morris": 34384.6
   }
  ],
  "right": [
   {
    "n": 3,
    "recursive": 65.8,
    "reversed_preorder": 83.7,
    "flagged_stack": 114,
    "morris": 142.8
   },
   {
    "n": 10,
    "recursive": 185.4,
    "reversed_preorder": 202,
    "flagged_stack": 430.2,
    "morris": 364.8
   },
   {
    "n": 30,
    "recursive": 549.6,
    "reversed_preorder": 419.9,
    "flagged_stack": 751,
    "morris": 800.7
   },
   {
    "n": 100,
    "recursive": 1716.5,
    "reversed_preorder": 1050.7,
    "flagged_stack": 2137.4,
    "morris": 2326.5
   },
   {
    "n": 1000,
    "recursive": 15085,
    "reversed_preorder": 8747.2,
    "flagged_stack": 14608.8,
    "morris": 23596.2
   }
  ],
  "left": [
   {
    "n": 3,
    "recursive": 67.8,
    "reversed_preorder": 86.9,
    "flagged_stack": 114,
    "morris": 164.5
   },
   {
    "n": 10,
    "recursive": 226,
    "reversed_preorder": 238.1,
    "flagged_stack": 419.6,
    "morris": 429.2
   },
   {
    "n": 30,
    "recursive": 632,
    "reversed_preorder": 425,
    "flagged_stack": 822.6,
    "morris": 1122.9
   },
   {
    "n": 100,
    "recursive": 2023.3,
    "reversed_preorder": 1140.4,
    "flagged_stack": 2087.1,
    "morris": 3108.5
   },
   {
    "n": 1000,
    "recursive": 19422,
    "reversed_preorder": 9264.7,
    "flagged_stack": 15247.4,
    "morris": 27393.1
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
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Morris traversal",
     "morisov-obilazak.html"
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
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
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
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
