// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brent": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn detect_cycle(head: CycleList) -> CycleList {\n    let first = head.as_ref()?;\n\n    // Prva faza: dužina kruga.\n    let mut tortoise = Rc::clone(first);\n    let mut hare = first.borrow().next.clone();\n    let (mut window, mut length) = (1usize, 1usize);\n    loop {\n        // Zec je stigao do kraja: kruga nema.\n        let node = hare?;\n        if Rc::ptr_eq(&node, &tortoise) {\n            break;\n        }\n        if length == window {\n            tortoise = Rc::clone(&node);\n            window *= 2;\n            length = 0;\n        }\n        hare = node.borrow().next.clone();\n        length += 1;\n    }\n\n    // Druga faza: ahead je length čvorova ispred behind. Kad behind uđe u\n    // krug, ahead je ceo jedan krug ispred, dakle na istom čvoru.\n    let mut ahead = Rc::clone(first);\n    for _ in 0..length {\n        let next = ahead.borrow().next.clone();\n        ahead = next.expect(\"u krugu nema kraja\");\n    }\n    let mut behind = Rc::clone(first);\n    while !Rc::ptr_eq(&behind, &ahead) {\n        let next_behind = behind.borrow().next.clone();\n        let next_ahead = ahead.borrow().next.clone();\n        // Oba su u repu ili u krugu, pa kraja nema.\n        behind = next_behind.expect(\"u krugu nema kraja\");\n        ahead = next_ahead.expect(\"u krugu nema kraja\");\n    }\n    Some(behind)\n}\n",
  "floyd": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn detect_cycle(head: CycleList) -> CycleList {\n    // Jedan korak: čvor iza ovoga, ili None na kraju liste.\n    fn step(at: &CycleList) -> CycleList {\n        at.as_ref().and_then(|node| node.borrow().next.clone())\n    }\n    // Isti čvor po adresi; dva prazna nisu susret.\n    fn same(a: &CycleList, b: &CycleList) -> bool {\n        matches!((a, b), (Some(a), Some(b)) if Rc::ptr_eq(a, b))\n    }\n\n    // Prva faza: brzi pravi dva koraka, spori jedan.\n    let (mut slow, mut fast) = (head.clone(), head.clone());\n    loop {\n        fast = step(&step(&fast));\n        // Brzi je izašao iz liste: kraj postoji, pa kruga nema.\n        fast.as_ref()?;\n        slow = step(&slow);\n        if same(&slow, &fast) {\n            break;\n        }\n    }\n\n    // Druga faza: rep je dug a, susret je b koraka iza početka kruga\n    // dužine c. Važi a + b = k·c, pa a koraka od susreta vodi na\n    // početak kruga, isto kao a koraka od glave.\n    let (mut from_head, mut from_meet) = (head, slow);\n    while !same(&from_head, &from_meet) {\n        from_head = step(&from_head);\n        from_meet = step(&from_meet);\n    }\n    from_meet\n}\n",
  "hash_set": "use leetcode_types::CycleList;\nuse std::collections::HashSet;\nuse std::rc::Rc;\n\npub fn detect_cycle(head: CycleList) -> CycleList {\n    // Adresa, a ne vrednost: vrednosti smeju da se ponavljaju.\n    let mut seen = HashSet::new();\n    let mut at = head;\n    while let Some(node) = at {\n        // Do početka kruga se stiže dvaput: prvo iz repa, pa iz kruga.\n        // Svaki raniji čvor je viđen samo jednom.\n        if !seen.insert(Rc::as_ptr(&node)) {\n            return Some(node);\n        }\n        at = node.borrow().next.clone();\n    }\n    None\n}\n",
  "rescan": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn detect_cycle(head: CycleList) -> CycleList {\n    let mut at = head.clone();\n    // Koliko čvorova je ispred trenutnog.\n    let mut before = 0usize;\n    while let Some(node) = at {\n        let next = node.borrow().next.clone();\n        // Kraj liste: kruga nema.\n        let target = next.as_ref()?;\n        // Da li target stoji među čvorovima od početka do ovog?\n        let mut probe = head.clone();\n        for _ in 0..=before {\n            let Some(earlier) = probe else { break };\n            if Rc::ptr_eq(&earlier, target) {\n                return next; // veza unazad: ovde krug počinje\n            }\n            probe = earlier.borrow().next.clone();\n        }\n        at = next;\n        before += 1;\n    }\n    None\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 3,
    "rescan": 38.2,
    "hash_set": 115.1,
    "floyd": 26.2,
    "brent": 24.2
   },
   {
    "n": 10,
    "rescan": 274.2,
    "hash_set": 588.8,
    "floyd": 62.4,
    "brent": 61.5
   },
   {
    "n": 30,
    "rescan": 2272.1,
    "hash_set": 2198.4,
    "floyd": 182.8,
    "brent": 164.1
   },
   {
    "n": 100,
    "rescan": 25159,
    "hash_set": 5132.6,
    "floyd": 594.1,
    "brent": 532.3
   },
   {
    "n": 300,
    "rescan": 220302,
    "hash_set": 17650.2,
    "floyd": 1777,
    "brent": 1570.2
   },
   {
    "n": 1000,
    "rescan": 2468585.9,
    "hash_set": 63699.9,
    "floyd": 6035.5,
    "brent": 5078
   },
   {
    "n": 3000,
    "rescan": 22154299.4,
    "hash_set": 157349.6,
    "floyd": 18215.8,
    "brent": 15438.9
   },
   {
    "n": 10000,
    "rescan": 261799094.7,
    "hash_set": 628781.6,
    "floyd": 62701.7,
    "brent": 51903.8
   }
  ],
  "whole": [
   {
    "n": 3,
    "rescan": 42.6,
    "hash_set": 220.3,
    "floyd": 45.8,
    "brent": 58.3
   },
   {
    "n": 10,
    "rescan": 281.9,
    "hash_set": 610.1,
    "floyd": 123,
    "brent": 177.6
   },
   {
    "n": 30,
    "rescan": 2281.7,
    "hash_set": 1978.1,
    "floyd": 348.1,
    "brent": 408.2
   },
   {
    "n": 100,
    "rescan": 25843.1,
    "hash_set": 4952.2,
    "floyd": 1124.5,
    "brent": 1395.2
   },
   {
    "n": 300,
    "rescan": 224821.7,
    "hash_set": 17683.1,
    "floyd": 3306.8,
    "brent": 4695.1
   },
   {
    "n": 1000,
    "rescan": 2448209.9,
    "hash_set": 64684.3,
    "floyd": 11168.7,
    "brent": 13098.5
   },
   {
    "n": 3000,
    "rescan": 22076370.4,
    "hash_set": 157170.1,
    "floyd": 34438.9,
    "brent": 43945.1
   },
   {
    "n": 10000,
    "rescan": 260438164,
    "hash_set": 630767.9,
    "floyd": 122521,
    "brent": 174111.7
   }
  ],
  "random": [
   {
    "n": 3,
    "rescan": 51.4,
    "hash_set": 223.6,
    "floyd": 50.4,
    "brent": 59.4
   },
   {
    "n": 10,
    "rescan": 305.8,
    "hash_set": 573.4,
    "floyd": 140.8,
    "brent": 161.7
   },
   {
    "n": 30,
    "rescan": 2350.2,
    "hash_set": 1989.3,
    "floyd": 383.7,
    "brent": 433.5
   },
   {
    "n": 100,
    "rescan": 25389.7,
    "hash_set": 4941.7,
    "floyd": 1250.3,
    "brent": 1396.9
   },
   {
    "n": 300,
    "rescan": 220880.5,
    "hash_set": 18121.6,
    "floyd": 3729.5,
    "brent": 4117.7
   },
   {
    "n": 1000,
    "rescan": 2492726.6,
    "hash_set": 63813,
    "floyd": 12456.3,
    "brent": 13508
   },
   {
    "n": 3000,
    "rescan": 22395150.3,
    "hash_set": 157003,
    "floyd": 39735.8,
    "brent": 41831.5
   },
   {
    "n": 10000,
    "rescan": 259498076,
    "hash_set": 635175.6,
    "floyd": 133455.5,
    "brent": 148549.8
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
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "matches!",
     "matches.html"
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
