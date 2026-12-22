// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brent": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn has_cycle(head: CycleList) -> bool {\n    let Some(first) = head else {\n        return false;\n    };\n    let mut tortoise = Rc::clone(&first);\n    let mut hare = first.borrow().next.clone();\n    // Koliko koraka sme zec da napravi pre nego što kornjača skoči.\n    let mut window = 1u32;\n    let mut walked = 1u32;\n    while let Some(node) = hare {\n        if Rc::ptr_eq(&node, &tortoise) {\n            return true; // zec se vratio tamo gde kornjača čeka\n        }\n        if walked == window {\n            // Prozor je istrošen: kornjača dolazi do zeca, prozor se\n            // udvostručuje, i brojanje kreće iz početka.\n            tortoise = Rc::clone(&node);\n            window *= 2;\n            walked = 0;\n        }\n        hare = node.borrow().next.clone();\n        walked += 1;\n    }\n    false\n}\n",
  "floyd": "use leetcode_types::CycleList;\nuse std::rc::Rc;\n\npub fn has_cycle(head: CycleList) -> bool {\n    // Jedan korak: čvor iza ovoga, ili None na kraju liste.\n    fn step(at: &CycleList) -> CycleList {\n        at.as_ref().and_then(|node| node.borrow().next.clone())\n    }\n\n    let (mut slow, mut fast) = (head.clone(), head);\n    loop {\n        // Brzi ide prvi; ako on stigne do kraja, kruga nema.\n        fast = step(&step(&fast));\n        slow = step(&slow);\n        match (&slow, &fast) {\n            (Some(s), Some(f)) if Rc::ptr_eq(s, f) => return true,\n            (_, None) => return false,\n            _ => {}\n        }\n    }\n}\n",
  "hash_set": "use leetcode_types::CycleList;\nuse std::collections::HashSet;\nuse std::rc::Rc;\n\npub fn has_cycle(head: CycleList) -> bool {\n    // Ključ je adresa čvora: vrednosti smeju da se ponavljaju, pa dva\n    // čvora sa istim brojem nisu isti čvor.\n    let mut seen = HashSet::new();\n    let mut at = head;\n    while let Some(node) = at {\n        // insert vraća false kad je adresa već bila u skupu.\n        if !seen.insert(Rc::as_ptr(&node)) {\n            return true;\n        }\n        at = node.borrow().next.clone();\n    }\n    // Stigli smo do kraja, a kraj postoji samo u listi bez kruga.\n    false\n}\n",
  "step_limit": "use leetcode_types::CycleList;\n\npub fn has_cycle(head: CycleList) -> bool {\n    // Najveća dužina liste po uslovu zadatka.\n    const MOST_NODES: usize = 10_000;\n    let mut at = head;\n    // Posle MOST_NODES koraka bez kraja bili smo na MOST_NODES + 1\n    // čvorova, a toliko različitih ne postoji.\n    for _ in 0..MOST_NODES {\n        match at {\n            Some(node) => at = node.borrow().next.clone(),\n            None => return false,\n        }\n    }\n    at.is_some()\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 3,
    "hash_set": 115.4,
    "step_limit": 22,
    "floyd": 27.1,
    "brent": 23.1
   },
   {
    "n": 10,
    "hash_set": 631.2,
    "step_limit": 58.8,
    "floyd": 62.5,
    "brent": 63.5
   },
   {
    "n": 30,
    "hash_set": 1953,
    "step_limit": 176.1,
    "floyd": 180.5,
    "brent": 170.8
   },
   {
    "n": 100,
    "hash_set": 4932.2,
    "step_limit": 558.5,
    "floyd": 597.8,
    "brent": 536.8
   },
   {
    "n": 300,
    "hash_set": 18132,
    "step_limit": 1658.7,
    "floyd": 1722.5,
    "brent": 1567.7
   },
   {
    "n": 1000,
    "hash_set": 64141.1,
    "step_limit": 5530.2,
    "floyd": 5686.6,
    "brent": 5211.6
   },
   {
    "n": 3000,
    "hash_set": 155494,
    "step_limit": 16400.8,
    "floyd": 17695.3,
    "brent": 15463.6
   },
   {
    "n": 10000,
    "hash_set": 628106.3,
    "step_limit": 54641.2,
    "floyd": 59065.7,
    "brent": 51057.5
   }
  ],
  "whole": [
   {
    "n": 3,
    "hash_set": 225.9,
    "step_limit": 60202.4,
    "floyd": 42.5,
    "brent": 43.3
   },
   {
    "n": 10,
    "hash_set": 566.7,
    "step_limit": 48259.9,
    "floyd": 115.1,
    "brent": 133.3
   },
   {
    "n": 30,
    "hash_set": 1959.6,
    "step_limit": 74696.2,
    "floyd": 334.2,
    "brent": 319.2
   },
   {
    "n": 100,
    "hash_set": 5121.4,
    "step_limit": 48311.8,
    "floyd": 1083.1,
    "brent": 1114.9
   },
   {
    "n": 300,
    "hash_set": 17590,
    "step_limit": 50573,
    "floyd": 3254.1,
    "brent": 3846.4
   },
   {
    "n": 1000,
    "hash_set": 64075.7,
    "step_limit": 51516.2,
    "floyd": 11304.9,
    "brent": 9788.3
   },
   {
    "n": 3000,
    "hash_set": 156179.9,
    "step_limit": 51389.9,
    "floyd": 33113.7,
    "brent": 33897.8
   },
   {
    "n": 10000,
    "hash_set": 631590.4,
    "step_limit": 55178.5,
    "floyd": 120734.2,
    "brent": 134673
   }
  ],
  "random": [
   {
    "n": 3,
    "hash_set": 223.5,
    "step_limit": 57249.3,
    "floyd": 38.4,
    "brent": 40.4
   },
   {
    "n": 10,
    "hash_set": 561.7,
    "step_limit": 48503.8,
    "floyd": 100.6,
    "brent": 98.3
   },
   {
    "n": 30,
    "hash_set": 1952.1,
    "step_limit": 66324.7,
    "floyd": 276.8,
    "brent": 249.5
   },
   {
    "n": 100,
    "hash_set": 4985.7,
    "step_limit": 70207.6,
    "floyd": 901.3,
    "brent": 816.3
   },
   {
    "n": 300,
    "hash_set": 17622.3,
    "step_limit": 59526.9,
    "floyd": 2703.2,
    "brent": 2402.1
   },
   {
    "n": 1000,
    "hash_set": 63872.8,
    "step_limit": 50945,
    "floyd": 8976.6,
    "brent": 7488.1
   },
   {
    "n": 3000,
    "hash_set": 156419.4,
    "step_limit": 51325.8,
    "floyd": 27234.1,
    "brent": 23629.1
   },
   {
    "n": 10000,
    "hash_set": 627881.4,
    "step_limit": 54635.6,
    "floyd": 94192.6,
    "brent": 83523.2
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
     "const",
     "const.html"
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
