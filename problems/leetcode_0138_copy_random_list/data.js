// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_map": "use leetcode_types::{RandomList, RandomNode};\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::rc::Rc;\n\npub fn copy_random_list(head: RandomList) -> RandomList {\n    // Ključ je adresa originala: vrednosti smeju da se ponavljaju, pa\n    // samo adresa kaže koji je to čvor.\n    let mut copies = HashMap::new();\n    let mut first = None;\n    let mut last: Option<Rc<RefCell<RandomNode>>> = None;\n    // Prvi prolaz: kopija svakog čvora, ulančana kao original.\n    let mut at = head.clone();\n    while let Some(node) = at {\n        let val = node.borrow().val;\n        let copy = Rc::new(RefCell::new(RandomNode::new(val)));\n        copies.insert(Rc::as_ptr(&node), Rc::clone(&copy));\n        match &last {\n            Some(tail) => tail.borrow_mut().next = Some(Rc::clone(&copy)),\n            None => first = Some(Rc::clone(&copy)),\n        }\n        last = Some(copy);\n        at = node.borrow().next.clone();\n    }\n\n    // Drugi prolaz: sve kopije postoje, pa random samo traži svoj par.\n    // Original i kopija se prolaze uporedo.\n    let (mut at, mut twin) = (head, first.clone());\n    while let (Some(node), Some(copy)) = (at, twin) {\n        let node = node.borrow();\n        if let Some(target) = &node.random {\n            // Weak::as_ptr daje adresu bez dizanja brojača.\n            let partner = &copies[&target.as_ptr()];\n            copy.borrow_mut().random = Some(Rc::downgrade(partner));\n        }\n        at = node.next.clone();\n        twin = copy.borrow().next.clone();\n    }\n    first\n}\n",
  "interleave": "use leetcode_types::{RandomList, RandomNode};\nuse std::cell::RefCell;\nuse std::rc::{Rc, Weak};\n\npub fn copy_random_list(head: RandomList) -> RandomList {\n    // 1. Umetni kopiju iza svakog čvora: A → A' → B → B' → ...\n    let mut at = head.clone();\n    while let Some(node) = at {\n        let mut original = node.borrow_mut();\n        let after = original.next.take();\n        let copy = Rc::new(RefCell::new(RandomNode::new(original.val)));\n        copy.borrow_mut().next = after.clone();\n        original.next = Some(copy);\n        at = after;\n    }\n\n    // 2. Random kopije je kopija random-a originala: njegov next.\n    let mut at = head.clone();\n    while let Some(node) = at {\n        let original = node.borrow();\n        // Pozajmica, ne nova veza: kopija se samo gleda.\n        let copy = original.next.as_ref().unwrap();\n        let target = original.random.as_ref().and_then(Weak::upgrade);\n        if let Some(target) = target {\n            let partner = target.borrow().next.as_ref().map(Rc::downgrade);\n            copy.borrow_mut().random = partner;\n        }\n        at = copy.borrow().next.clone();\n    }\n\n    // 3. Razdvoji: svaki original preskoči svoju kopiju, i svaka kopija\n    // preskoči sledeći original. Polazna lista je opet kakva je bila.\n    let first = head.as_ref().and_then(|node| node.borrow().next.clone());\n    let mut at = head;\n    while let Some(node) = at {\n        let mut original = node.borrow_mut();\n        let copy = original.next.take().unwrap();\n        let mut copy = copy.borrow_mut();\n        let after = copy.next.take();\n        if let Some(next) = &after {\n            copy.next = next.borrow().next.clone();\n        }\n        original.next = after.clone();\n        at = after;\n    }\n    first\n}\n",
  "recursive": "use leetcode_types::{RandomList, RandomNode};\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::rc::{Rc, Weak};\n\npub fn copy_random_list(head: RandomList) -> RandomList {\n    type Link = Rc<RefCell<RandomNode>>;\n    type Copies = HashMap<*const RefCell<RandomNode>, Link>;\n\n    /// Kopija čvora `node` i svega što je od njega dostižno.\n    fn copy(node: &Link, copies: &mut Copies) -> Link {\n        // Već kopiran: random koji vodi unazad ne sme da pravi drugu\n        // kopiju istog čvora.\n        if let Some(done) = copies.get(&Rc::as_ptr(node)) {\n            return Rc::clone(done);\n        }\n        let val = node.borrow().val;\n        let fresh = Rc::new(RefCell::new(RandomNode::new(val)));\n        copies.insert(Rc::as_ptr(node), Rc::clone(&fresh));\n        let original = node.borrow();\n        // Prvo cela lista iza ovog čvora, pa tek onda random: kad se\n        // vrati, kopija svakog čvora već postoji.\n        let next = original.next.as_ref().map(|after| copy(after, copies));\n        let target = original.random.as_ref().and_then(Weak::upgrade);\n        let random = target.map(|to| Rc::downgrade(&copy(&to, copies)));\n        let mut twin = fresh.borrow_mut();\n        twin.next = next;\n        twin.random = random;\n        drop(twin);\n        fresh\n    }\n\n    let mut copies = Copies::new();\n    head.map(|first| copy(&first, &mut copies))\n}\n",
  "sorted_addresses": "use leetcode_types::{RandomList, RandomNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn copy_random_list(head: RandomList) -> RandomList {\n    // Originali redom; i-ti original ima i-tu kopiju.\n    let mut originals = Vec::new();\n    let mut at = head;\n    while let Some(node) = at {\n        at = node.borrow().next.clone();\n        originals.push(node);\n    }\n    // Parovi (adresa, mesto u listi), uređeni po adresi.\n    let mut places: Vec<(usize, usize)> = originals\n        .iter()\n        .enumerate()\n        .map(|(i, node)| (Rc::as_ptr(node) as usize, i))\n        .collect();\n    places.sort_unstable();\n\n    let copies: Vec<_> = originals\n        .iter()\n        .map(|node| RandomNode::new(node.borrow().val))\n        .map(|copy| Rc::new(RefCell::new(copy)))\n        .collect();\n    for (i, node) in originals.iter().enumerate() {\n        let mut copy = copies[i].borrow_mut();\n        copy.next = copies.get(i + 1).cloned();\n        if let Some(target) = &node.borrow().random {\n            // Adresa cilja je sigurno u nizu: random vodi u istu listu.\n            let address = target.as_ptr() as usize;\n            let spot = places.partition_point(|&(a, _)| a < address);\n            copy.random = Some(Rc::downgrade(&copies[places[spot].1]));\n        }\n    }\n    copies.into_iter().next()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "hash_map": 294.1,
    "recursive": 323.1,
    "sorted_addresses": 242.1,
    "interleave": 152.8
   },
   {
    "n": 10,
    "hash_map": 1222.8,
    "recursive": 1367,
    "sorted_addresses": 812.6,
    "interleave": 714.3
   },
   {
    "n": 30,
    "hash_map": 4447.7,
    "recursive": 4969.6,
    "sorted_addresses": 2268,
    "interleave": 2101.9
   },
   {
    "n": 100,
    "hash_map": 13517.6,
    "recursive": 15617.3,
    "sorted_addresses": 8777,
    "interleave": 6935.1
   },
   {
    "n": 300,
    "hash_map": 42549.3,
    "recursive": 50704.9,
    "sorted_addresses": 28796.4,
    "interleave": 21330.4
   },
   {
    "n": 1000,
    "hash_map": 156273.9,
    "recursive": 178377.5,
    "sorted_addresses": 103306.8,
    "interleave": 72084.3
   }
  ],
  "none": [
   {
    "n": 3,
    "hash_map": 242.9,
    "recursive": 251.4,
    "sorted_addresses": 218.2,
    "interleave": 137.4
   },
   {
    "n": 10,
    "hash_map": 1051.1,
    "recursive": 1149.5,
    "sorted_addresses": 685.4,
    "interleave": 658.3
   },
   {
    "n": 30,
    "hash_map": 3865.4,
    "recursive": 4386.6,
    "sorted_addresses": 1768.9,
    "interleave": 1946.2
   },
   {
    "n": 100,
    "hash_map": 11572,
    "recursive": 12885,
    "sorted_addresses": 6676.2,
    "interleave": 6486.4
   },
   {
    "n": 300,
    "hash_map": 37926.5,
    "recursive": 41509.4,
    "sorted_addresses": 20003.2,
    "interleave": 20563.2
   },
   {
    "n": 1000,
    "hash_map": 133261.7,
    "recursive": 150204.6,
    "sorted_addresses": 71972.9,
    "interleave": 67637
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
    ],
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
     "Binary search",
     "binarna-pretraga.html"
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
     "Interleaved copies",
     "preplitanje-kopija.html"
    ],
    [
     "Old-to-new map",
     "mapa-starih-na-nove.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "Weak",
     "weak.html"
    ]
   ]
  ]
 ]
};
