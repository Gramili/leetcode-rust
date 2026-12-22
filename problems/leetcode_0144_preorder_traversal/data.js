// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "explicit_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    // Podstabla koja čekaju. Na vrhu je ono koje dolazi prvo.\n    // Prazan koren daje prazan stek, pa petlja ne krene ni jednom.\n    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n\n    while let Some(node) = stack.pop() {\n        let node = node.borrow();\n        // Ispred čvora ne dolazi niko iz njegovog podstabla, pa se\n        // zapisuje odmah, bez čekanja.\n        out.push(node.val);\n\n        // Stek vraća obrnutim redom: ko poslednji uđe, prvi izlazi.\n        // Desno dete zato ulazi prvo, da bi levo bilo obiđeno pre njega.\n        // clone samo poveća brojač vlasnika u Rc.\n        if let Some(right) = node.right.clone() {\n            stack.push(right);\n        }\n        if let Some(left) = node.left.clone() {\n            stack.push(left);\n        }\n    }\n    out\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    let mut current = root;\n\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            // Levo nema ničega: čvor se zapisuje i ide se desno. Desna\n            // veza je ili pravo dete, ili nit nazad do pretka.\n            out.push(node.borrow().val);\n            current = node.borrow().right.clone();\n            continue;\n        };\n\n        // Prethodnik: najdesniji čvor levog podstabla. Posle njega se\n        // obilazak nastavlja desnim podstablom čvora node.\n        let mut last = left.clone();\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno; ptr_eq poredi adrese, ne vrednosti.\n                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,\n                // Drugi dolazak: čvor je već zapisan. Nit se briše, i\n                // prelazi se na desno podstablo.\n                Some(_) => {\n                    last.borrow_mut().right = None;\n                    current = node.borrow().right.clone();\n                    break;\n                }\n                // Prvi dolazak: baš sada je čvor na redu. Ostavi nit,\n                // pa siđi levo.\n                None => {\n                    out.push(node.borrow().val);\n                    last.borrow_mut().right = Some(node.clone());\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    out\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    // Pomoćna funkcija prima mesto u kom čvor možda stoji, pa nijedan Rc\n    // ne mora da se kopira, i brojači vlasnika se ne diraju.\n    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {\n        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n\n        // Čvor ide prvi, čim se do njega stigne...\n        out.push(node.val);\n        // ...zatim sve što je levo...\n        visit(&node.left, out);\n        // ...pa sve što je desno.\n        visit(&node.right, out);\n    }\n\n    // Jedan zajednički niz za sve pozive, da se brojevi ne prepisuju.\n    let mut out = Vec::new();\n    visit(&root, &mut out);\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursive": 69,
    "explicit_stack": 105.9,
    "morris": 92
   },
   {
    "n": 10,
    "recursive": 234.9,
    "explicit_stack": 293.1,
    "morris": 362.6
   },
   {
    "n": 30,
    "recursive": 581.3,
    "explicit_stack": 660.7,
    "morris": 1018.1
   },
   {
    "n": 100,
    "recursive": 1759,
    "explicit_stack": 1714.9,
    "morris": 3295.8
   },
   {
    "n": 1000,
    "recursive": 15090.6,
    "explicit_stack": 13339.9,
    "morris": 30813.1
   }
  ],
  "right": [
   {
    "n": 3,
    "recursive": 63.1,
    "explicit_stack": 94.9,
    "morris": 58.5
   },
   {
    "n": 10,
    "recursive": 198.2,
    "explicit_stack": 186.6,
    "morris": 158.6
   },
   {
    "n": 30,
    "recursive": 435.7,
    "explicit_stack": 364.3,
    "morris": 333
   },
   {
    "n": 100,
    "recursive": 1134.6,
    "explicit_stack": 983,
    "morris": 879.3
   },
   {
    "n": 1000,
    "recursive": 10755.1,
    "explicit_stack": 8113.7,
    "morris": 7075.6
   }
  ],
  "left": [
   {
    "n": 3,
    "recursive": 62.8,
    "explicit_stack": 81.8,
    "morris": 102.9
   },
   {
    "n": 10,
    "recursive": 172.7,
    "explicit_stack": 188.2,
    "morris": 355.5
   },
   {
    "n": 30,
    "recursive": 534,
    "explicit_stack": 415.5,
    "morris": 960.5
   },
   {
    "n": 100,
    "recursive": 1806.3,
    "explicit_stack": 959.4,
    "morris": 2872.1
   },
   {
    "n": 1000,
    "recursive": 18377.5,
    "explicit_stack": 8738.4,
    "morris": 25958.9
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
