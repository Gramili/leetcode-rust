// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bfs_map": "use leetcode_types::{Graph, GraphNode};\nuse std::cell::RefCell;\nuse std::collections::{HashMap, VecDeque};\nuse std::rc::Rc;\n\npub fn clone_graph(node: Graph) -> Graph {\n    let root = node?;\n    let fresh = |val| Rc::new(RefCell::new(GraphNode::new(val)));\n    let val = root.borrow().val;\n    let first = fresh(val);\n    // Vrednost -> kopija. Ko je u mapi, već je viđen i već je u redu.\n    let mut copies = HashMap::from([(val, Rc::clone(&first))]);\n    let mut queue = VecDeque::from([root]);\n\n    while let Some(node) = queue.pop_front() {\n        let node = node.borrow();\n        let mut neighbors = Vec::with_capacity(node.neighbors.len());\n        for next in &node.neighbors {\n            let val = next.borrow().val;\n            // Prvi put viđen: napravi kopiju i stavi original u red.\n            let copy = copies.entry(val).or_insert_with(|| {\n                queue.push_back(Rc::clone(next));\n                fresh(val)\n            });\n            neighbors.push(Rc::clone(copy));\n        }\n        copies[&node.val].borrow_mut().neighbors = neighbors;\n    }\n    Some(first)\n}\n",
  "dfs_map": "use leetcode_types::{Graph, GraphNode};\nuse std::cell::RefCell;\nuse std::collections::HashMap;\nuse std::rc::Rc;\n\npub fn clone_graph(node: Graph) -> Graph {\n    type Link = Rc<RefCell<GraphNode>>;\n\n    /// Kopija čvora `node`, sa kopijama svih suseda.\n    fn copy(node: &Link, copies: &mut HashMap<i32, Link>) -> Link {\n        let val = node.borrow().val;\n        // Ovaj čvor je već kopiran: vrati tu kopiju. Bez ove provere\n        // bi krug u grafu vrteo rekurziju zauvek.\n        if let Some(done) = copies.get(&val) {\n            return Rc::clone(done);\n        }\n        let fresh = Rc::new(RefCell::new(GraphNode::new(val)));\n        // Kopija ulazi u mapu PRE suseda: sused koji vodi nazad ovde\n        // mora da je nađe.\n        copies.insert(val, Rc::clone(&fresh));\n        let original = node.borrow();\n        // Kopija se ne drži pozajmljenom dok rekurzija radi.\n        let neighbors: Vec<Link> = original\n            .neighbors\n            .iter()\n            .map(|next| copy(next, copies))\n            .collect();\n        fresh.borrow_mut().neighbors = neighbors;\n        fresh\n    }\n\n    // Vrednosti su različite, pa vrednost služi kao ime čvora.\n    let mut copies = HashMap::new();\n    node.map(|root| copy(&root, &mut copies))\n}\n",
  "two_passes": "use leetcode_types::{Graph, GraphNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn clone_graph(node: Graph) -> Graph {\n    type Link = Rc<RefCell<GraphNode>>;\n\n    /// Napravi praznu kopiju za `val`, ako je još nema. Vraća da li je\n    /// kopija upravo nastala, to jest da li je čvor viđen prvi put.\n    fn fresh(copies: &mut Vec<Option<Link>>, val: i32) -> bool {\n        let at = val as usize;\n        if copies.len() <= at {\n            copies.resize(at + 1, None);\n        }\n        if copies[at].is_some() {\n            return false;\n        }\n        copies[at] = Some(Rc::new(RefCell::new(GraphNode::new(val))));\n        true\n    }\n\n    let root = node?;\n    // Vrednosti su 1..=n bez ponavljanja, pa je vrednost i indeks.\n    let mut copies: Vec<Option<Link>> = Vec::new();\n    fresh(&mut copies, root.borrow().val);\n    // Prvi prolaz: originali redom kojim su nađeni. Niz je ujedno i\n    // red čekanja: `at` je prvi koji još nije pregledan.\n    let mut originals = vec![root];\n    let mut at = 0;\n    while at < originals.len() {\n        let node = Rc::clone(&originals[at]);\n        for next in &node.borrow().neighbors {\n            if fresh(&mut copies, next.borrow().val) {\n                originals.push(Rc::clone(next));\n            }\n        }\n        at += 1;\n    }\n\n    // Drugi prolaz: svi čvorovi već imaju kopiju, pa je svaka grana\n    // samo prepis iz niza.\n    let copy_of = |val: i32| copies[val as usize].clone().unwrap();\n    for node in &originals {\n        let node = node.borrow();\n        let neighbors = node.neighbors.iter();\n        let neighbors = neighbors.map(|next| copy_of(next.borrow().val));\n        copy_of(node.val).borrow_mut().neighbors = neighbors.collect();\n    }\n    // Rezultat je kopija čvora koji je predat.\n    let first = originals[0].borrow().val;\n    Some(copy_of(first))\n}\n"
 },
 "bench": {
  "ring": [
   {
    "n": 4,
    "dfs_map": 641,
    "bfs_map": 760.8,
    "two_passes": 598.6
   },
   {
    "n": 10,
    "dfs_map": 1580.8,
    "bfs_map": 1771.4,
    "two_passes": 1524.9
   },
   {
    "n": 30,
    "dfs_map": 5098.8,
    "bfs_map": 5834,
    "two_passes": 3993.4
   },
   {
    "n": 100,
    "dfs_map": 15332.9,
    "bfs_map": 17213.6,
    "two_passes": 11514.7
   },
   {
    "n": 300,
    "dfs_map": 60340.9,
    "bfs_map": 63697.9,
    "two_passes": 32787.3
   },
   {
    "n": 1000,
    "dfs_map": 189145.9,
    "bfs_map": 186457.1,
    "two_passes": 110553.3
   }
  ],
  "sparse": [
   {
    "n": 4,
    "dfs_map": 645.4,
    "bfs_map": 802.7,
    "two_passes": 618.5
   },
   {
    "n": 10,
    "dfs_map": 1955.9,
    "bfs_map": 2262.1,
    "two_passes": 1882.9
   },
   {
    "n": 30,
    "dfs_map": 7467.3,
    "bfs_map": 7675.5,
    "two_passes": 4956.2
   },
   {
    "n": 100,
    "dfs_map": 20902.7,
    "bfs_map": 23640.1,
    "two_passes": 15274
   },
   {
    "n": 300,
    "dfs_map": 66795.2,
    "bfs_map": 72579.3,
    "two_passes": 44776.5
   },
   {
    "n": 1000,
    "dfs_map": 255180.9,
    "bfs_map": 260285.7,
    "two_passes": 159887.1
   }
  ],
  "dense": [
   {
    "n": 4,
    "dfs_map": 693.2,
    "bfs_map": 823,
    "two_passes": 660.7
   },
   {
    "n": 10,
    "dfs_map": 3032.3,
    "bfs_map": 3333.1,
    "two_passes": 2071.5
   },
   {
    "n": 30,
    "dfs_map": 22398.3,
    "bfs_map": 23627.3,
    "two_passes": 11158.1
   },
   {
    "n": 100,
    "dfs_map": 227879.9,
    "bfs_map": 232649.4,
    "two_passes": 102466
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Old-to-new map",
     "mapa-starih-na-nove.html"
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
     "Graph",
     "graf.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "Vec",
     "vec.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "entry",
     "entry.html"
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
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
