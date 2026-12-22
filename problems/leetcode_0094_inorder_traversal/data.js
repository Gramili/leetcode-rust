// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "explicit_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    // Čvorovi u koje se ušlo, a nisu zapisani. Na vrhu je najdublji.\n    let mut stack: Vec<Rc<RefCell<TreeNode>>> = Vec::new();\n    // Koren podstabla koje je sledeće na redu.\n    let mut current = root;\n\n    loop {\n        // Silazi levo dokle može. Svaki čvor usput čeka svoj red.\n        while let Some(node) = current {\n            // clone ovde ne kopira čvor, nego samo dodaje još jednog\n            // vlasnika: poveća se brojač u Rc.\n            current = node.borrow().left.clone();\n            stack.push(node);\n        }\n\n        // Levo više nema ničega, pa je na redu onaj ko najkraće čeka.\n        // Prazan stek ovde znači da je obiđeno celo stablo.\n        let Some(node) = stack.pop() else {\n            return out;\n        };\n        out.push(node.borrow().val);\n\n        // Ostalo je desno podstablo. Ako je prazno, unutrašnja petlja se\n        // neće ni izvršiti, i odmah se skida sledeći sa steka.\n        current = node.borrow().right.clone();\n    }\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    let mut out = Vec::new();\n    let mut current = root;\n\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            // Levo nema ničega, pa je čvor odmah na redu. Desna veza vodi\n            // ili u desno podstablo, ili kroz nit nazad do pretka.\n            out.push(node.borrow().val);\n            current = node.borrow().right.clone();\n            continue;\n        };\n\n        // Prethodnik: najdesniji čvor levog podstabla. On se u rezultatu\n        // nalazi tačno ispred čvora node, a desna veza mu je prazna.\n        let mut last = left.clone();\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno. ptr_eq poredi adrese čvorova, jer\n                // ista vrednost sme da stoji u više njih.\n                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,\n                // Nit već postoji, dakle levo podstablo je obiđeno.\n                // Nit se briše, čvor se zapisuje, i ide se desno.\n                Some(_) => {\n                    last.borrow_mut().right = None;\n                    out.push(node.borrow().val);\n                    current = node.borrow().right.clone();\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    out\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {\n    // Pomoćna funkcija dobija referencu na mesto u kom čvor možda stoji.\n    // Tako se nijedan Rc ne kopira, a brojači vlasnika ostaju netaknuti.\n    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {\n        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.\n        let Some(node) = spot else {\n            return;\n        };\n        // Čvor se pozajmljuje samo za čitanje, i to do kraja poziva.\n        // Istovremenih čitanja sme da bude koliko god treba.\n        let node = node.borrow();\n\n        // Sve što je levo dolazi pre ovog čvora...\n        visit(&node.left, out);\n        // ...zatim on sam...\n        out.push(node.val);\n        // ...a tek onda sve što je desno.\n        visit(&node.right, out);\n    }\n\n    // Svi pozivi dopisuju u isti niz. Da svaki vraća svoj, isti brojevi bi\n    // se prepisivali na svakom nivou stabla.\n    let mut out = Vec::new();\n    visit(&root, &mut out);\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursive": 71.7,
    "explicit_stack": 107.8,
    "morris": 94.8
   },
   {
    "n": 10,
    "recursive": 238.2,
    "explicit_stack": 347.6,
    "morris": 360.2
   },
   {
    "n": 30,
    "recursive": 628.5,
    "explicit_stack": 836.4,
    "morris": 1031.3
   },
   {
    "n": 100,
    "recursive": 1874.2,
    "explicit_stack": 2319.1,
    "morris": 3270.4
   },
   {
    "n": 1000,
    "recursive": 15622.3,
    "explicit_stack": 18735.7,
    "morris": 29744.9
   }
  ],
  "right": [
   {
    "n": 3,
    "recursive": 62,
    "explicit_stack": 99.5,
    "morris": 59.7
   },
   {
    "n": 10,
    "recursive": 194.8,
    "explicit_stack": 249.9,
    "morris": 158.9
   },
   {
    "n": 30,
    "recursive": 443.8,
    "explicit_stack": 489.9,
    "morris": 331
   },
   {
    "n": 100,
    "recursive": 1205.1,
    "explicit_stack": 1302.7,
    "morris": 891.9
   },
   {
    "n": 1000,
    "recursive": 11080.4,
    "explicit_stack": 10878.8,
    "morris": 7590.1
   }
  ],
  "left": [
   {
    "n": 3,
    "recursive": 65.9,
    "explicit_stack": 101.8,
    "morris": 104.9
   },
   {
    "n": 10,
    "recursive": 187.8,
    "explicit_stack": 340.1,
    "morris": 361.1
   },
   {
    "n": 30,
    "recursive": 613.1,
    "explicit_stack": 740,
    "morris": 1047.9
   },
   {
    "n": 100,
    "recursive": 1944.9,
    "explicit_stack": 1769.3,
    "morris": 3143.2
   },
   {
    "n": 1000,
    "recursive": 19029.4,
    "explicit_stack": 13715.6,
    "morris": 29424.7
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
