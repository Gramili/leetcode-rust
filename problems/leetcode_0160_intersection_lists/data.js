// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {\n    let mut at_a = head_a;\n    while let Some(a) = at_a {\n        // Ista adresa, ne ista vrednost: vrednosti se ponavljaju.\n        let mut at_b = head_b.clone();\n        while let Some(b) = at_b {\n            if Rc::ptr_eq(&a, &b) {\n                return Some(a);\n            }\n            at_b = b.borrow().next.clone();\n        }\n        at_a = a.borrow().next.clone();\n    }\n    None\n}\n",
  "equal_lengths": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {\n    // Jedan korak: čvor iza ovoga, ili None na kraju liste.\n    fn step(at: &CycleList) -> CycleList {\n        at.as_ref().and_then(|node| node.borrow().next.clone())\n    }\n    fn length(head: &CycleList) -> usize {\n        let (mut count, mut at) = (0, head.clone());\n        while at.is_some() {\n            count += 1;\n            at = step(&at);\n        }\n        count\n    }\n\n    let (len_a, len_b) = (length(&head_a), length(&head_b));\n    let (mut a, mut b) = (head_a, head_b);\n    // Duža lista odmakne za razliku: do kraja je sada obema isto.\n    for _ in len_b..len_a {\n        a = step(&a);\n    }\n    for _ in len_a..len_b {\n        b = step(&b);\n    }\n    // Zajedno korak po korak; presek je prvi čvor gde su isti.\n    loop {\n        match (a, b) {\n            (Some(x), Some(y)) if !Rc::ptr_eq(&x, &y) => {\n                a = x.borrow().next.clone();\n                b = y.borrow().next.clone();\n            }\n            // Isti čvor, ili oba na kraju bez preseka.\n            (found, _) => return found,\n        }\n    }\n}\n",
  "floyd_cycle": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {\n    // Jedan korak: čvor iza ovoga, ili None na kraju liste.\n    fn step(at: &CycleList) -> CycleList {\n        at.as_ref().and_then(|node| node.borrow().next.clone())\n    }\n    // Isti čvor po adresi; dva prazna nisu susret.\n    fn same(a: &CycleList, b: &CycleList) -> bool {\n        matches!((a, b), (Some(a), Some(b)) if Rc::ptr_eq(a, b))\n    }\n    // Početak kruga ili None, kao u zadatku 142.\n    fn cycle_start(head: &CycleList) -> CycleList {\n        // Brzi pravi dva koraka, spori jedan, dok se ne sretnu.\n        let (mut slow, mut fast) = (head.clone(), head.clone());\n        loop {\n            fast = step(&step(&fast));\n            fast.as_ref()?;\n            slow = step(&slow);\n            if same(&slow, &fast) {\n                break;\n            }\n        }\n        // Od glave i od susreta isti broj koraka do početka kruga.\n        let (mut from_head, mut from_meet) = (head.clone(), slow);\n        while !same(&from_head, &from_meet) {\n            from_head = step(&from_head);\n            from_meet = step(&from_meet);\n        }\n        from_meet\n    }\n\n    let first = head_a.clone()?;\n    head_b.as_ref()?;\n    // Poslednji čvor liste A.\n    let mut tail = first;\n    loop {\n        let next = tail.borrow().next.clone();\n        match next {\n            Some(next) => tail = next,\n            None => break,\n        }\n    }\n    // Privremena veza: iz repa A na početak B.\n    tail.borrow_mut().next = head_b;\n    let found = cycle_start(&head_a);\n    // Lista mora da ostane kakva je bila; bez ovoga bi i krug ostao zauvek.\n    tail.borrow_mut().next = None;\n    found\n}\n",
  "hash_set": "use leetcode_types::CycleList;\nuse std::collections::HashSet;\nuse std::rc::Rc;\n\npub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {\n    // Adresa bez dizanja brojača vlasnika: skup ne drži čvorove.\n    let mut seen = HashSet::new();\n    let mut at = head_a;\n    while let Some(node) = at {\n        seen.insert(Rc::as_ptr(&node));\n        at = node.borrow().next.clone();\n    }\n    // Prvi zajednički čvor; svi iza njega su takođe zajednički.\n    let mut at = head_b;\n    while let Some(node) = at {\n        if seen.contains(&Rc::as_ptr(&node)) {\n            return Some(node);\n        }\n        at = node.borrow().next.clone();\n    }\n    None\n}\n",
  "switch_lists": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {\n    // Isti čvor po adresi, ili oba prazna: tada je odgovor None.\n    fn same(a: &CycleList, b: &CycleList) -> bool {\n        match (a, b) {\n            (Some(a), Some(b)) => Rc::ptr_eq(a, b),\n            (None, None) => true,\n            _ => false,\n        }\n    }\n    // Korak napred, a sa kraja svoje liste na početak druge.\n    fn advance(at: &CycleList, other: &CycleList) -> CycleList {\n        match at {\n            Some(node) => node.borrow().next.clone(),\n            None => other.clone(),\n        }\n    }\n\n    let (mut a, mut b) = (head_a.clone(), head_b.clone());\n    while !same(&a, &b) {\n        a = advance(&a, &head_b);\n        b = advance(&b, &head_a);\n    }\n    a\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 3,
    "brute_force": 28.1,
    "hash_set": 113.6,
    "equal_lengths": 34.5,
    "switch_lists": 36.8,
    "floyd_cycle": 35.4
   },
   {
    "n": 10,
    "brute_force": 235.2,
    "hash_set": 553.7,
    "equal_lengths": 114.6,
    "switch_lists": 105.8,
    "floyd_cycle": 112.3
   },
   {
    "n": 30,
    "brute_force": 1802.5,
    "hash_set": 2012.1,
    "equal_lengths": 344.5,
    "switch_lists": 296.9,
    "floyd_cycle": 332.6
   },
   {
    "n": 100,
    "brute_force": 19388.7,
    "hash_set": 5244.8,
    "equal_lengths": 1109.2,
    "switch_lists": 938,
    "floyd_cycle": 1068.3
   },
   {
    "n": 300,
    "brute_force": 168314.5,
    "hash_set": 17409.7,
    "equal_lengths": 3288,
    "switch_lists": 2719.8,
    "floyd_cycle": 3178
   },
   {
    "n": 1000,
    "brute_force": 1852878.9,
    "hash_set": 61911.3,
    "equal_lengths": 10971.8,
    "switch_lists": 8984.6,
    "floyd_cycle": 10535
   },
   {
    "n": 3000,
    "brute_force": 16659408.1,
    "hash_set": 160028.6,
    "equal_lengths": 33505,
    "switch_lists": 27180.1,
    "floyd_cycle": 31733.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_set": 627602,
    "equal_lengths": 115653.5,
    "switch_lists": 94319.9,
    "floyd_cycle": 113216.9
   },
   {
    "n": 30000,
    "brute_force": null,
    "hash_set": 2258871.5,
    "equal_lengths": 348700.7,
    "switch_lists": 285641.6,
    "floyd_cycle": 341344.3
   }
  ],
  "random": [
   {
    "n": 3,
    "brute_force": 43.4,
    "hash_set": 145.9,
    "equal_lengths": 48.6,
    "switch_lists": 45.4,
    "floyd_cycle": 70.4
   },
   {
    "n": 10,
    "brute_force": 224.3,
    "hash_set": 593.5,
    "equal_lengths": 125.9,
    "switch_lists": 115.2,
    "floyd_cycle": 185.4
   },
   {
    "n": 30,
    "brute_force": 1633.5,
    "hash_set": 2153.1,
    "equal_lengths": 358.9,
    "switch_lists": 303.3,
    "floyd_cycle": 532.3
   },
   {
    "n": 100,
    "brute_force": 16443,
    "hash_set": 5224.6,
    "equal_lengths": 1103.7,
    "switch_lists": 929.8,
    "floyd_cycle": 1728.7
   },
   {
    "n": 300,
    "brute_force": 143387.6,
    "hash_set": 17405.8,
    "equal_lengths": 3256.8,
    "switch_lists": 2729.4,
    "floyd_cycle": 5111.8
   },
   {
    "n": 1000,
    "brute_force": 1623764,
    "hash_set": 62362.7,
    "equal_lengths": 10969.2,
    "switch_lists": 9073.7,
    "floyd_cycle": 17114.4
   },
   {
    "n": 3000,
    "brute_force": 14741599.9,
    "hash_set": 160881.6,
    "equal_lengths": 33673,
    "switch_lists": 27440.1,
    "floyd_cycle": 52121.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_set": 620090.4,
    "equal_lengths": 118571.1,
    "switch_lists": 95920.7,
    "floyd_cycle": 185553.4
   },
   {
    "n": 30000,
    "brute_force": null,
    "hash_set": 2284781,
    "equal_lengths": 367829.8,
    "switch_lists": 292386.2,
    "floyd_cycle": 583026.6
   }
  ],
  "last": [
   {
    "n": 3,
    "brute_force": 38.9,
    "hash_set": 127.6,
    "equal_lengths": 36.9,
    "switch_lists": 38.5,
    "floyd_cycle": 53.6
   },
   {
    "n": 10,
    "brute_force": 272.3,
    "hash_set": 566.8,
    "equal_lengths": 116.6,
    "switch_lists": 108.3,
    "floyd_cycle": 208.4
   },
   {
    "n": 30,
    "brute_force": 1915.5,
    "hash_set": 1913.4,
    "equal_lengths": 348.8,
    "switch_lists": 297.6,
    "floyd_cycle": 589.7
   },
   {
    "n": 100,
    "brute_force": 20625.5,
    "hash_set": 5559.4,
    "equal_lengths": 1109.7,
    "switch_lists": 930.2,
    "floyd_cycle": 1899
   },
   {
    "n": 300,
    "brute_force": 170503.5,
    "hash_set": 16908.8,
    "equal_lengths": 3337.6,
    "switch_lists": 2720.3,
    "floyd_cycle": 5630.1
   },
   {
    "n": 1000,
    "brute_force": 1856600.2,
    "hash_set": 61846.4,
    "equal_lengths": 11069.3,
    "switch_lists": 9047.3,
    "floyd_cycle": 18744.1
   },
   {
    "n": 3000,
    "brute_force": 16675440.9,
    "hash_set": 161088.5,
    "equal_lengths": 33291,
    "switch_lists": 27402.6,
    "floyd_cycle": 56467.1
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_set": 626818.2,
    "equal_lengths": 116716.6,
    "switch_lists": 94531,
    "floyd_cycle": 204970.9
   },
   {
    "n": 30000,
    "brute_force": null,
    "hash_set": 2258662,
    "equal_lengths": 352669.5,
    "switch_lists": 286774.4,
    "floyd_cycle": 617895.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Linked list",
     "povezana-lista.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Length alignment",
     "izjednacavanje-duzina.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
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
     "matches!",
     "matches.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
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
