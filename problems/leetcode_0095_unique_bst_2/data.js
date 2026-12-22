// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_count": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Nova kopija stabla u kojoj je svaki broj veći za shift.\n    fn shifted(tree: &Tree, shift: i32) -> Tree {\n        // Prazno stablo nema šta da se kopira: ? odmah vraća None.\n        let node = tree.as_ref()?.borrow();\n        Some(Rc::new(RefCell::new(TreeNode {\n            val: node.val + shift,\n            left: shifted(&node.left, shift),\n            right: shifted(&node.right, shift),\n        })))\n    }\n\n    // shapes[k] su sva stabla sa brojevima od 1 do k.\n    let mut shapes: Vec<Vec<Tree>> = vec![vec![None]];\n    for count in 1..=n {\n        let mut trees = Vec::new();\n        for root in 1..=count {\n            // Levo su brojevi 1..root - 1, a to je već gotov spisak.\n            let lefts = &shapes[(root - 1) as usize];\n            // Desno ih je count - root. Oblici su isti kao za 1, 2, 3, ...,\n            // samo svaki broj treba uvećati za root.\n            let rights = &shapes[(count - root) as usize];\n            for left in lefts {\n                for right in rights {\n                    // Obe strane se kopiraju, pa nijedan čvor nije u dva\n                    // stabla i svako sme da se menja bez obzira na druga.\n                    trees.push(Some(Rc::new(RefCell::new(TreeNode {\n                        val: root,\n                        left: shifted(left, 0),\n                        right: shifted(right, root),\n                    }))));\n                }\n            }\n        }\n        shapes.push(trees);\n    }\n\n    // Traži se samo poslednji spisak; manja stabla se ovde oslobađaju.\n    shapes.pop().unwrap_or_default()\n}\n",
  "insert_largest": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Nova kopija celog stabla, čvor po čvor.\n    fn copy(tree: &Tree) -> Tree {\n        let node = tree.as_ref()?.borrow();\n        Some(Rc::new(RefCell::new(TreeNode {\n            val: node.val,\n            left: copy(&node.left),\n            right: copy(&node.right),\n        })))\n    }\n\n    // Čvor sa najvećim brojem. Desno od njega nikad nema ničega.\n    let top = |val: i32, left: Tree| {\n        let right = None;\n        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))\n    };\n\n    // Bez brojeva postoji jedno stablo, prazno.\n    let mut trees: Vec<Tree> = vec![None];\n    for largest in 1..=n {\n        let mut next = Vec::new();\n        for tree in &trees {\n            // Najveći kao koren: celo staro stablo je levo od njega.\n            next.push(top(largest, copy(tree)));\n\n            // Dužina desne ivice: od korena stalno desno, do kraja.\n            let mut edge = 0;\n            let mut at = tree.clone();\n            while let Some(node) = at {\n                edge += 1;\n                at = node.borrow().right.clone();\n            }\n\n            // Najveći ispod čvora na dubini depth, uvek kao desno dete.\n            for depth in 1..=edge {\n                let fresh = copy(tree);\n                let mut parent = fresh.clone();\n                for _ in 1..depth {\n                    parent = parent.and_then(|p| p.borrow().right.clone());\n                }\n                if let Some(parent) = parent {\n                    // Ono što je tu visilo manje je od najvećeg, pa\n                    // prelazi levo od njega. take ga skida bez kopiranja.\n                    let below = parent.borrow_mut().right.take();\n                    parent.borrow_mut().right = top(largest, below);\n                }\n                next.push(fresh);\n            }\n        }\n        trees = next;\n    }\n    trees\n}\n",
  "range_recursion": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {\n    // Kraće ime, da se dugačak tip ne ponavlja u svakom redu.\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Sva stabla pretrage sa brojevima od low do high.\n    fn build(low: i32, high: i32) -> Vec<Tree> {\n        // Od praznog opsega se pravi tačno jedno stablo: prazno. Kad bi\n        // ovde stajao prazan spisak, donje petlje ne bi imale šta da spoje\n        // i nijedno stablo ne bi nastalo.\n        if low > high {\n            return vec![None];\n        }\n\n        let mut trees = Vec::new();\n        for root in low..=high {\n            // Koren deli opseg: manji brojevi moraju levo, a veći desno.\n            let lefts = build(low, root - 1);\n            let rights = build(root + 1, high);\n\n            // Strane ne zavise jedna od druge, pa se uzimaju svi parovi.\n            for left in &lefts {\n                for right in &rights {\n                    // clone ovde ne kopira podstablo, nego samo vezu ka\n                    // njemu. Isto podstablo zato visi u više stabala.\n                    let (left, right) = (left.clone(), right.clone());\n                    let node = TreeNode {\n                        val: root,\n                        left,\n                        right,\n                    };\n                    trees.push(Some(Rc::new(RefCell::new(node))));\n                }\n            }\n        }\n        trees\n    }\n\n    build(1, n)\n}\n",
  "shared_ranges": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {\n    // Kraće ime, da se dugačak tip ne ponavlja u svakom redu.\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n    let n = n as usize;\n\n    // known[len][low] su sva stabla od len uzastopnih brojeva, počev od\n    // low. Za len = 0 je to uvek jedno stablo, i to prazno. Mesto 0 se ne\n    // koristi, da bi low bio baš prvi broj, a ne broj umanjen za jedan.\n    let mut known: Vec<Vec<Vec<Tree>>> = vec![vec![vec![None]; n + 2]];\n\n    // Opsezi idu od kratkih ka dugačkim, pa su oba dela uvek već u tabeli.\n    for len in 1..=n {\n        let mut row = vec![Vec::new()];\n        for low in 1..=n + 1 - len {\n            let mut trees = Vec::new();\n            for smaller in 0..len {\n                // Levo od korena je smaller brojeva, a desno svi ostali.\n                let root = low + smaller;\n                let lefts = &known[smaller][low];\n                let rights = &known[len - 1 - smaller][root + 1];\n                for left in lefts {\n                    for right in rights {\n                        // Nov je samo koren. clone samo doda vlasnika\n                        // postojećem podstablu, čvorovi se ne kopiraju.\n                        let node = TreeNode {\n                            val: root as i32,\n                            left: left.clone(),\n                            right: right.clone(),\n                        };\n                        trees.push(Some(Rc::new(RefCell::new(node))));\n                    }\n                }\n            }\n            row.push(trees);\n        }\n        known.push(row);\n    }\n\n    // Poslednji red ima samo jedan opseg, od 1 do n. pop ga iznosi iz\n    // tabele, pa rezultat ne mora da se prepisuje.\n    known\n        .pop()\n        .and_then(|mut row| row.pop())\n        .unwrap_or_default()\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 1,
    "range_recursion": 130.3,
    "by_count": 177.4,
    "insert_largest": 97.8,
    "shared_ranges": 355.5
   },
   {
    "n": 2,
    "range_recursion": 416.1,
    "by_count": 355.3,
    "insert_largest": 257.9,
    "shared_ranges": 633.3
   },
   {
    "n": 3,
    "range_recursion": 1425.4,
    "by_count": 926.4,
    "insert_largest": 779.7,
    "shared_ranges": 1153.9
   },
   {
    "n": 4,
    "range_recursion": 4780.8,
    "by_count": 3528.6,
    "insert_largest": 2768.4,
    "shared_ranges": 2751.1
   },
   {
    "n": 5,
    "range_recursion": 15548.6,
    "by_count": 10886.8,
    "insert_largest": 10303.7,
    "shared_ranges": 5671.6
   },
   {
    "n": 6,
    "range_recursion": 51295.8,
    "by_count": 41895.1,
    "insert_largest": 42489.6,
    "shared_ranges": 14402
   },
   {
    "n": 7,
    "range_recursion": 167760.3,
    "by_count": 163686.2,
    "insert_largest": 169912.6,
    "shared_ranges": 39839.5
   },
   {
    "n": 8,
    "range_recursion": 544565.4,
    "by_count": 635429.3,
    "insert_largest": 644000.7,
    "shared_ranges": 111465.8
   },
   {
    "n": 10,
    "range_recursion": 5456317.3,
    "by_count": 10356294.5,
    "insert_largest": 9923998,
    "shared_ranges": 1122720.4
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
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Catalan numbers",
     "katalanovi-brojevi.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Structural sharing",
     "zajednicki-delovi.html"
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
     "take",
     "take.html"
    ]
   ]
  ]
 ]
};
