// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    type Node = Rc<RefCell<TreeNode>>;\n\n    let mut previous: Option<Node> = None;\n    let mut wrong: Option<(Node, Node)> = None;\n    let mut current = root.clone();\n\n    while let Some(node) = current {\n        let left = node.borrow().left.clone();\n        if let Some(left) = left {\n            // Najdesniji čvor levog podstabla. Petlja staje na praznoj\n            // desnoj vezi, ili na niti koja se vraća baš u node.\n            let mut last = left.clone();\n            loop {\n                let next = last.borrow().right.clone();\n                match next {\n                    Some(next) if !Rc::ptr_eq(&next, &node) => last = next,\n                    _ => break,\n                }\n            }\n            if last.borrow().right.is_none() {\n                // Prvi dolazak: ostavi nit za povratak, pa siđi levo.\n                last.borrow_mut().right = Some(node.clone());\n                current = Some(left);\n                continue;\n            }\n            // Drugi dolazak: levo je gotovo, pa se nit briše.\n            last.borrow_mut().right = None;\n        }\n\n        // Ovde se čvorovi pojavljuju redom, od najmanjeg ka najvećem.\n        current = node.borrow().right.clone();\n        let before = previous.replace(node.clone());\n        // Od prethodnog ostaje nešto samo ako je veći, dakle kod pada.\n        let bigger = before.filter(|b| b.borrow().val > node.borrow().val);\n        if let Some(before) = bigger {\n            match &mut wrong {\n                // Prvi pad: prevelik je onaj ispred.\n                None => wrong = Some((before, node)),\n                // Drugi pad: premali je onaj iza.\n                Some((_, second)) => *second = node,\n            }\n        }\n        // Posle drugog pada se zna sve, ali petlja ide dalje: prekid bi\n        // u stablu ostavio niti koje još nisu obrisane.\n    }\n\n    if let Some((first, second)) = wrong {\n        let mut first = first.borrow_mut();\n        let mut second = second.borrow_mut();\n        mem::swap(&mut first.val, &mut second.val);\n    }\n}\n",
  "sort_values": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    // Kraće ime za mesto u kom čvor možda stoji.\n    type Link = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Prvi obilazak: prepiši vrednosti, redom levo, čvor, desno.\n    fn read(spot: &Link, values: &mut Vec<i32>) {\n        if let Some(node) = spot {\n            let node = node.borrow();\n            read(&node.left, values);\n            values.push(node.val);\n            read(&node.right, values);\n        }\n    }\n\n    /// Drugi obilazak, istim redom: svaki čvor dobija sledeću vrednost.\n    fn write(spot: &Link, values: &mut impl Iterator<Item = i32>) {\n        if let Some(node) = spot {\n            // Veza ka čvoru je obična referenca, a ipak se čvor menja.\n            // To dozvoljava RefCell: pravilo se proverava pri izvršavanju.\n            let mut node = node.borrow_mut();\n            write(&node.left, values);\n            if let Some(val) = values.next() {\n                node.val = val;\n            }\n            write(&node.right, values);\n        }\n    }\n\n    let mut values = Vec::new();\n    read(root, &mut values);\n    // U ispravnom stablu je ovaj niz uređen, pa ga sortiranje popravlja\n    // ma koliko vrednosti bilo na pogrešnom mestu.\n    values.sort_unstable();\n    write(root, &mut values.into_iter());\n}\n",
  "two_violations": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {\n    // Kraća imena: sam čvor, mesto u kom čvor možda stoji, i dva krivca.\n    type Node = Rc<RefCell<TreeNode>>;\n    type Link = Option<Node>;\n    type Pair = Option<(Node, Node)>;\n\n    fn visit(spot: &Link, previous: &mut Link, wrong: &mut Pair) {\n        let Some(node) = spot else {\n            return;\n        };\n        visit(&node.borrow().left, previous, wrong);\n\n        // replace upiše ovaj čvor kao prethodni, a vrati onaj pre njega.\n        let before = previous.replace(node.clone());\n        // U ispravnom stablu bi prethodni uvek bio manji. filter zadrži\n        // samo onog koji je veći, a to znači da niz ovde opada.\n        let bigger = before.filter(|b| b.borrow().val > node.borrow().val);\n        if let Some(before) = bigger {\n            match wrong {\n                // Prvi pad: prevelik je onaj ispred, dakle before. Drugi\n                // krivac je za sada ovaj čvor, jer možda drugog pada\n                // neće ni biti.\n                None => *wrong = Some((before, node.clone())),\n                // Drugi pad: premali je onaj iza, dakle ovaj čvor.\n                Some((_, second)) => *second = node.clone(),\n            }\n        }\n\n        visit(&node.borrow().right, previous, wrong);\n    }\n\n    let mut wrong = None;\n    visit(root, &mut None, &mut wrong);\n\n    if let Some((first, second)) = wrong {\n        // Čvorovi ostaju gde jesu. Mesta menjaju samo vrednosti u njima.\n        let mut first = first.borrow_mut();\n        let mut second = second.borrow_mut();\n        mem::swap(&mut first.val, &mut second.val);\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "sort_values": 94.2,
    "two_violations": 60.6,
    "morris": 69.4
   },
   {
    "n": 10,
    "sort_values": 382.2,
    "two_violations": 208,
    "morris": 293.9
   },
   {
    "n": 30,
    "sort_values": 1146.5,
    "two_violations": 583.3,
    "morris": 913.1
   },
   {
    "n": 100,
    "sort_values": 3581.7,
    "two_violations": 1924.6,
    "morris": 3031.2
   },
   {
    "n": 1000,
    "sort_values": 39477.1,
    "two_violations": 18021.7,
    "morris": 30277.7
   }
  ],
  "neighbours": [
   {
    "n": 3,
    "sort_values": 92.4,
    "two_violations": 59.1,
    "morris": 68.5
   },
   {
    "n": 10,
    "sort_values": 395.5,
    "two_violations": 194.4,
    "morris": 282.4
   },
   {
    "n": 30,
    "sort_values": 1153.5,
    "two_violations": 586.7,
    "morris": 890.3
   },
   {
    "n": 100,
    "sort_values": 3624.8,
    "two_violations": 1935.9,
    "morris": 3059.4
   },
   {
    "n": 1000,
    "sort_values": 39560.3,
    "two_violations": 18564.4,
    "morris": 30609.9
   }
  ],
  "chain": [
   {
    "n": 3,
    "sort_values": 85.9,
    "two_violations": 54.8,
    "morris": 84
   },
   {
    "n": 10,
    "sort_values": 284.3,
    "two_violations": 164.2,
    "morris": 300
   },
   {
    "n": 30,
    "sort_values": 1076.2,
    "two_violations": 581.7,
    "morris": 919.2
   },
   {
    "n": 100,
    "sort_values": 3848.9,
    "two_violations": 2036.7,
    "morris": 3033.2
   },
   {
    "n": 1000,
    "sort_values": 45229.3,
    "two_violations": 21559.9,
    "morris": 29063.2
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
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Sorting",
     "sortiranje.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "Option::replace",
     "option-replace.html"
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
