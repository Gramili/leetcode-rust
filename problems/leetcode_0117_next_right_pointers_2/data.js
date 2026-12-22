// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "growing_list": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    let mut current = root.clone();\n\n    // Jedan krug je jedan nivo, i current je tada njegov prvi čvor.\n    while current.is_some() {\n        // Lista nivoa ispod: na početku prazna, bez prvog i poslednjeg.\n        let (mut first, mut last) = (None, None::<Rc<RefCell<Node>>>);\n\n        while let Some(node) = current {\n            let node = node.borrow();\n            // Deca ovog čvora su komad liste, od head do tail.\n            let piece = match (&node.left, &node.right) {\n                (Some(left), Some(right)) => {\n                    left.borrow_mut().next = Some(right.clone());\n                    Some((left, right))\n                }\n                // Jedino dete je i početak i kraj komada.\n                (Some(only), None) | (None, Some(only)) => Some((only, only)),\n                (None, None) => None,\n            };\n            if let Some((head, tail)) = piece {\n                let head = Some(head.clone());\n                match last.replace(tail.clone()) {\n                    // Dotadašnji kraj pokazuje na komad, ma čiji on bio.\n                    Some(end) => end.borrow_mut().next = head,\n                    // Prvi komad na koji se naiđe počinje nivo.\n                    None => first = head,\n                }\n            }\n            // Gornji nivo je povezan još u prošlom krugu.\n            current = node.next.clone();\n        }\n        current = first;\n    }\n    root\n}\n",
  "last_at_depth": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    type Link = Rc<RefCell<Node>>;\n\n    fn visit(node: &Link, depth: usize, last: &mut Vec<Link>) {\n        match last.get_mut(depth) {\n            // Na ovoj dubini je neko već bio, i to levo od ovog čvora.\n            Some(spot) => {\n                let before = mem::replace(spot, node.clone());\n                before.borrow_mut().next = Some(node.clone());\n            }\n            // Prvi na ovoj dubini: levo od njega nema nikoga.\n            None => last.push(node.clone()),\n        }\n        let node = node.borrow();\n        // Levo pre desnog, da čvorovi svakog nivoa stižu sleva nadesno.\n        if let Some(left) = &node.left {\n            visit(left, depth + 1, last);\n        }\n        if let Some(right) = &node.right {\n            visit(right, depth + 1, last);\n        }\n    }\n\n    if let Some(node) = &root {\n        visit(node, 0, &mut Vec::new());\n    }\n    root\n}\n",
  "right_first": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    type Link = Option<Rc<RefCell<Node>>>;\n\n    /// Prvo dete desno od roditelja: preskaču se čvorovi bez dece.\n    fn first_child(mut parent: Link) -> Link {\n        while let Some(node) = parent {\n            let node = node.borrow();\n            let child = node.left.as_ref().or(node.right.as_ref());\n            if child.is_some() {\n                return child.cloned();\n            }\n            parent = node.next.clone();\n        }\n        None\n    }\n\n    fn visit(node: &Rc<RefCell<Node>>) {\n        let node = node.borrow();\n        if let (Some(left), Some(right)) = (&node.left, &node.right) {\n            left.borrow_mut().next = Some(right.clone());\n        }\n        // Samo poslednje dete gleda preko granice roditelja.\n        if let Some(outer) = node.right.as_ref().or(node.left.as_ref()) {\n            outer.borrow_mut().next = first_child(node.next.clone());\n        }\n        // Desno pre levog: traženje ide udesno po gornjem nivou, pa on\n        // u tom delu već mora da bude povezan.\n        if let Some(right) = &node.right {\n            visit(right);\n        }\n        if let Some(left) = &node.left {\n            visit(left);\n        }\n    }\n\n    if let Some(node) = &root {\n        visit(node);\n    }\n    root\n}\n",
  "two_levels": "use leetcode_types::Node;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {\n    let mut level: Vec<Rc<RefCell<Node>>> = root.iter().cloned().collect();\n    let mut below = Vec::new();\n\n    while !level.is_empty() {\n        // Svaki čvor pokazuje na onog iza sebe. Poslednji nema par.\n        for pair in level.windows(2) {\n            pair[0].borrow_mut().next = Some(pair[1].clone());\n        }\n        // Skupljaju se samo deca koja postoje, pa rupa u nizu nema.\n        for node in level.drain(..) {\n            let node = node.borrow();\n            below.extend(node.left.clone());\n            below.extend(node.right.clone());\n        }\n        mem::swap(&mut level, &mut below);\n    }\n    root\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "two_levels": 106,
    "last_at_depth": 64.4,
    "right_first": 38.8,
    "growing_list": 37.9
   },
   {
    "n": 10,
    "two_levels": 287.6,
    "last_at_depth": 215.2,
    "right_first": 157.4,
    "growing_list": 131.6
   },
   {
    "n": 30,
    "two_levels": 758.6,
    "last_at_depth": 580.9,
    "right_first": 556.8,
    "growing_list": 420.9
   },
   {
    "n": 100,
    "two_levels": 2086.8,
    "last_at_depth": 1683.6,
    "right_first": 2050.5,
    "growing_list": 1343.4
   },
   {
    "n": 1000,
    "two_levels": 16465.7,
    "last_at_depth": 15636.7,
    "right_first": 20663.9,
    "growing_list": 13250
   },
   {
    "n": 3000,
    "two_levels": 51028.1,
    "last_at_depth": 47645,
    "right_first": 64248.7,
    "growing_list": 41697.5
   },
   {
    "n": 6000,
    "two_levels": 111133.3,
    "last_at_depth": 91548.2,
    "right_first": 124205.4,
    "growing_list": 87747.4
   }
  ],
  "full": [
   {
    "n": 3,
    "two_levels": 92.9,
    "last_at_depth": 55.4,
    "right_first": 28.5,
    "growing_list": 29.7
   },
   {
    "n": 10,
    "two_levels": 219.8,
    "last_at_depth": 116.6,
    "right_first": 98.6,
    "growing_list": 80.4
   },
   {
    "n": 30,
    "two_levels": 563.3,
    "last_at_depth": 372.6,
    "right_first": 316.1,
    "growing_list": 239.7
   },
   {
    "n": 100,
    "two_levels": 1410.8,
    "last_at_depth": 1023.3,
    "right_first": 1071.5,
    "growing_list": 792.8
   },
   {
    "n": 1000,
    "two_levels": 12896.7,
    "last_at_depth": 9491.3,
    "right_first": 10173.7,
    "growing_list": 10388.9
   },
   {
    "n": 3000,
    "two_levels": 40366.3,
    "last_at_depth": 28873.6,
    "right_first": 33004.5,
    "growing_list": 30474.4
   },
   {
    "n": 6000,
    "two_levels": 92207.6,
    "last_at_depth": 60519.4,
    "right_first": 68918.1,
    "growing_list": 81586.3
   }
  ],
  "by_level": [
   {
    "n": 3,
    "two_levels": 93.9,
    "last_at_depth": 58.7,
    "right_first": 28.6,
    "growing_list": 29.4
   },
   {
    "n": 10,
    "two_levels": 229.1,
    "last_at_depth": 117.9,
    "right_first": 99.8,
    "growing_list": 79.1
   },
   {
    "n": 30,
    "two_levels": 606.8,
    "last_at_depth": 341.8,
    "right_first": 304,
    "growing_list": 230.6
   },
   {
    "n": 100,
    "two_levels": 1540.8,
    "last_at_depth": 978.5,
    "right_first": 1138,
    "growing_list": 795
   },
   {
    "n": 1000,
    "two_levels": 12100,
    "last_at_depth": 9250.5,
    "right_first": 10753.2,
    "growing_list": 8628.6
   },
   {
    "n": 3000,
    "two_levels": 36360.2,
    "last_at_depth": 27315.3,
    "right_first": 33706.4,
    "growing_list": 27152
   },
   {
    "n": 6000,
    "two_levels": 73559.3,
    "last_at_depth": 54587.7,
    "right_first": 67455.1,
    "growing_list": 55637.5
   }
  ],
  "chain": [
   {
    "n": 3,
    "two_levels": 109.2,
    "last_at_depth": 69.4,
    "right_first": 40.4,
    "growing_list": 41.7
   },
   {
    "n": 10,
    "two_levels": 230.5,
    "last_at_depth": 242.8,
    "right_first": 134.7,
    "growing_list": 129.1
   },
   {
    "n": 30,
    "two_levels": 572.6,
    "last_at_depth": 577.4,
    "right_first": 449.4,
    "growing_list": 342.1
   },
   {
    "n": 100,
    "two_levels": 1702.7,
    "last_at_depth": 1613.7,
    "right_first": 1560.8,
    "growing_list": 1133.2
   },
   {
    "n": 1000,
    "two_levels": 15805.8,
    "last_at_depth": 17832.5,
    "right_first": 16778.1,
    "growing_list": 10628.8
   },
   {
    "n": 3000,
    "two_levels": 47455.1,
    "last_at_depth": 61765.9,
    "right_first": 57217.2,
    "growing_list": 32172.3
   },
   {
    "n": 6000,
    "two_levels": 96590.2,
    "last_at_depth": 129232.2,
    "right_first": 125302.3,
    "growing_list": 64037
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
     "Linked list",
     "povezana-lista.html"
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
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
    ],
    [
     "Next pointers on a level",
     "veza-ka-susedu.html"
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
     "Linked list",
     "povezana-lista.html"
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
     "match",
     "match.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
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
     "Vec::drain",
     "drain.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
