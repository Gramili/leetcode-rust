// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {\n    let mut current = root;\n    // Zbir od korena do mesta odakle se došlo u tekući čvor.\n    let mut sum = 0;\n    let mut found = false;\n\n    while let Some(node) = current {\n        let val = node.borrow().val;\n        let right = node.borrow().right.clone();\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            sum += val;\n            // Bez obe veze je samo poslednji čvor obilaska. Ostali listovi\n            // ovde imaju nit, pa se proveravaju na njenom drugom kraju.\n            found |= right.is_none() && sum == target_sum;\n            current = right;\n            continue;\n        };\n\n        // Najdesniji čvor levog podstabla, i zbir od left do njega.\n        let mut last = left.clone();\n        let mut below = left.borrow().val;\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno. ptr_eq poredi adrese, ne vrednosti.\n                Some(next) if !Rc::ptr_eq(&next, &node) => {\n                    below += next.borrow().val;\n                    last = next;\n                }\n                // Nit postoji, dakle došlo se iz čvora last, i sum je zbir\n                // celog puta do njega. Sada se vidi i da li je on list.\n                Some(_) => {\n                    found |= last.borrow().left.is_none() && sum == target_sum;\n                    last.borrow_mut().right = None;\n                    // Vrati se na zbir do čvora node, pa nastavi desno.\n                    sum -= below;\n                    current = right;\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    sum += val;\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    // Petlja ide do kraja i kad je put nađen, da bi sve niti bile obrisane.\n    found\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {\n    /// Da li od `node` do nekog lista može da se sabere tačno `rest`?\n    fn reaches(node: &Rc<RefCell<TreeNode>>, rest: i32) -> bool {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        if node.left.is_none() && node.right.is_none() {\n            // Samo list sme da odgovori. Usput se za nulu ne pita ništa,\n            // jer ispod mogu da budu i negativni brojevi.\n            return rest == 0;\n        }\n        // Desna strana se gleda samo ako leva nije uspela. Za prazno mesto\n        // is_some_and odmah daje false, bez novog poziva.\n        node.left.as_ref().is_some_and(|next| reaches(next, rest))\n            || node.right.as_ref().is_some_and(|next| reaches(next, rest))\n    }\n\n    // Prazno stablo nema nijedan put, pa odgovor nije true ni za nulu.\n    root.as_ref().is_some_and(|root| reaches(root, target_sum))\n}\n",
  "rest_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {\n    // Par: čvor, i koliko treba da se sabere od njega pa do lista.\n    let mut stack = Vec::new();\n    stack.extend(root.map(|root| (root, target_sum)));\n\n    while let Some((node, rest)) = stack.pop() {\n        let node = node.borrow();\n        let rest = rest - node.val;\n        if rest == 0 && node.left.is_none() && node.right.is_none() {\n            // Put je nađen, a ono što još čeka na steku nije ni važno.\n            return true;\n        }\n        // Levo dete ide poslednje, da bi bilo na vrhu.\n        for child in [&node.right, &node.left].into_iter().flatten() {\n            // Ostatak je broj, pa svako dete dobija svoju kopiju. Zato pri\n            // povratku nema šta da se poništava.\n            stack.push((child.clone(), rest));\n        }\n    }\n    false\n}\n",
  "sums_from_leaves": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {\n    /// Po jedan zbir za svaki list ispod `node`, sleva nadesno.\n    fn sums(node: &Rc<RefCell<TreeNode>>) -> Vec<i32> {\n        let node = node.borrow();\n        // Prazno mesto daje prazan spisak: kroz njega ne ide nijedan put.\n        let mut all = node.left.as_ref().map_or(Vec::new(), sums);\n        all.extend(node.right.iter().flat_map(sums));\n        if all.is_empty() {\n            // Ispod nema nijednog puta, dakle ovo je list.\n            all.push(0);\n        }\n        // Svaki put odozdo se produžava za ovaj čvor. Zato se isti zbir\n        // menja po jednom za svakog pretka svog lista.\n        for sum in &mut all {\n            *sum += node.val;\n        }\n        all\n    }\n\n    root.is_some_and(|root| sums(&root).contains(&target_sum))\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 10,
    "sums_from_leaves": 363.1,
    "rest_stack": 165.4,
    "morris": 292.4,
    "recursive": 111.5
   },
   {
    "n": 100,
    "sums_from_leaves": 4789.8,
    "rest_stack": 1535.9,
    "morris": 3233.1,
    "recursive": 1312.4
   },
   {
    "n": 1000,
    "sums_from_leaves": 54546.2,
    "rest_stack": 13975.1,
    "morris": 31257.1,
    "recursive": 13087.5
   },
   {
    "n": 5000,
    "sums_from_leaves": 268371.6,
    "rest_stack": 70761.3,
    "morris": 164353.8,
    "recursive": 64237.9
   }
  ],
  "found": [
   {
    "n": 10,
    "sums_from_leaves": 376.9,
    "rest_stack": 139.4,
    "morris": 276.6,
    "recursive": 87.6
   },
   {
    "n": 100,
    "sums_from_leaves": 5043.1,
    "rest_stack": 906.3,
    "morris": 3278,
    "recursive": 727.8
   },
   {
    "n": 1000,
    "sums_from_leaves": 53991.5,
    "rest_stack": 7092.8,
    "morris": 33211.3,
    "recursive": 6530.8
   },
   {
    "n": 5000,
    "sums_from_leaves": 267898.2,
    "rest_stack": 31218.8,
    "morris": 168134.7,
    "recursive": 28166
   }
  ],
  "deep": [
   {
    "n": 10,
    "sums_from_leaves": 317.5,
    "rest_stack": 140.4,
    "morris": 254.8,
    "recursive": 86.2
   },
   {
    "n": 100,
    "sums_from_leaves": 4833.2,
    "rest_stack": 1199.8,
    "morris": 2839,
    "recursive": 1138.6
   },
   {
    "n": 1000,
    "sums_from_leaves": 193813.8,
    "rest_stack": 10716.1,
    "morris": 28063.3,
    "recursive": 10754.8
   },
   {
    "n": 5000,
    "sums_from_leaves": 3236149,
    "rest_stack": 53340.6,
    "morris": 146291,
    "recursive": 58372.1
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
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
     "flat_map",
     "flat-map.html"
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
