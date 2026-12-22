// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "height_first": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order_bottom(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Broj nivoa u podstablu.\n    fn height(spot: &Tree) -> usize {\n        let Some(node) = spot else {\n            return 0;\n        };\n        let node = node.borrow();\n        1 + height(&node.left).max(height(&node.right))\n    }\n\n    /// `rows` su redovi za ovaj nivo i sve ispod njega. Redovi iznad su\n    /// odsečeni, pa je ovaj nivo uvek poslednji.\n    fn fill(spot: &Tree, rows: &mut [Vec<i32>]) {\n        // Prazno mesto se proverava prvo: ispod najdubljeg čvora nema reda.\n        let Some(node) = spot else {\n            return;\n        };\n        let Some((own, deeper)) = rows.split_last_mut() else {\n            return;\n        };\n        let node = node.borrow();\n        own.push(node.val);\n        fill(&node.left, deeper);\n        fill(&node.right, deeper);\n    }\n\n    // Prvi prolaz samo broji, a drugi upisuje. Posle njega nema obrtanja.\n    let mut out = vec![Vec::new(); height(&root)];\n    fill(&root, &mut out);\n    out\n}\n",
  "insert_front": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn level_order_bottom(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    let mut queue: VecDeque<_> = root.into_iter().collect();\n\n    while !queue.is_empty() {\n        // U redu je tačno jedan nivo. Deca koja usput uđu su već sledeći.\n        let count = queue.len();\n        let mut level = Vec::with_capacity(count);\n        for _ in 0..count {\n            let Some(node) = queue.pop_front() else {\n                break;\n            };\n            let node = node.borrow();\n            level.push(node.val);\n            queue.extend(node.left.clone());\n            queue.extend(node.right.clone());\n        }\n        // Dublji nivo ide ispred svih ranijih. Da bi mesto 0 bilo slobodno,\n        // svaki od njih se pomera.\n        out.insert(0, level);\n    }\n    out\n}\n",
  "one_list": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order_bottom(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    // Iz spiska se ništa ne skida: pročitani čvorovi ostaju na mestu.\n    let mut nodes: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    // Za svaki nivo mesto na kom počinje.\n    let mut starts = Vec::new();\n    let mut start = 0;\n\n    // Nivo je deo spiska od start do kraja. Njegova deca se dodaju iza, pa\n    // se dotadašnji kraj pamti kao početak sledećeg.\n    while start < nodes.len() {\n        starts.push(start);\n        let end = nodes.len();\n        for i in start..end {\n            let node = Rc::clone(&nodes[i]);\n            let node = node.borrow();\n            nodes.extend(node.left.clone());\n            nodes.extend(node.right.clone());\n        }\n        start = end;\n    }\n\n    // Sa kraja spiska se odseca po jedan nivo: prvo najdublji, na kraju\n    // koren. Rezultat tako odmah nastaje u traženom redosledu.\n    let value = |node: Rc<RefCell<TreeNode>>| node.borrow().val;\n    let cut = |&start| nodes.drain(start..).map(value).collect();\n    starts.iter().rev().map(cut).collect()\n}\n",
  "reverse_at_end": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn level_order_bottom(\n    // Prazno stablo je None.\n    root: Option<Rc<RefCell<TreeNode>>>,\n) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Nivo koji se čita, i nivo koji se usput skuplja za sledeći krug.\n    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        let mut level = Vec::with_capacity(current.len());\n        for node in current.drain(..) {\n            let node = node.borrow();\n            level.push(node.val);\n            next.extend(node.left.clone());\n            next.extend(node.right.clone());\n        }\n        // Na kraj, iako je dublji nivo u rezultatu ispred. Dodavanje na\n        // kraj ne pomera nikoga.\n        out.push(level);\n        mem::swap(&mut current, &mut next);\n    }\n\n    // Menja se samo redosled nivoa. Brojevi u njima se ne pomeraju, jer\n    // spoljni niz čuva samo adresu i dužinu svakog reda.\n    out.reverse();\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "insert_front": 219.2,
    "reverse_at_end": 218.7,
    "height_first": 194.1,
    "one_list": 303.6
   },
   {
    "n": 10,
    "insert_front": 605.3,
    "reverse_at_end": 552.4,
    "height_first": 521.5,
    "one_list": 837.1
   },
   {
    "n": 30,
    "insert_front": 1506.6,
    "reverse_at_end": 1291.9,
    "height_first": 1415.4,
    "one_list": 1553.8
   },
   {
    "n": 100,
    "insert_front": 3754.4,
    "reverse_at_end": 2951.6,
    "height_first": 4448.3,
    "one_list": 3386
   },
   {
    "n": 1000,
    "insert_front": 26834.8,
    "reverse_at_end": 17066.3,
    "height_first": 38485.9,
    "one_list": 19750
   },
   {
    "n": 2000,
    "insert_front": 54055.2,
    "reverse_at_end": 33767.5,
    "height_first": 74114.3,
    "one_list": 38820.4
   }
  ],
  "full": [
   {
    "n": 3,
    "insert_front": 228.3,
    "reverse_at_end": 188.1,
    "height_first": 155.6,
    "one_list": 256.8
   },
   {
    "n": 10,
    "insert_front": 409.5,
    "reverse_at_end": 376.4,
    "height_first": 328.3,
    "one_list": 603.9
   },
   {
    "n": 30,
    "insert_front": 967.7,
    "reverse_at_end": 853.1,
    "height_first": 905.3,
    "one_list": 1001.7
   },
   {
    "n": 100,
    "insert_front": 2597.1,
    "reverse_at_end": 1852.8,
    "height_first": 2736.6,
    "one_list": 2057
   },
   {
    "n": 1000,
    "insert_front": 19863.6,
    "reverse_at_end": 12021.3,
    "height_first": 20887.4,
    "one_list": 14578.7
   },
   {
    "n": 2000,
    "insert_front": 38187,
    "reverse_at_end": 23432.8,
    "height_first": 41427.1,
    "one_list": 29086.3
   }
  ],
  "chain": [
   {
    "n": 3,
    "insert_front": 224.9,
    "reverse_at_end": 228.6,
    "height_first": 205,
    "one_list": 306.2
   },
   {
    "n": 10,
    "insert_front": 947.7,
    "reverse_at_end": 820.1,
    "height_first": 669.2,
    "one_list": 984.6
   },
   {
    "n": 30,
    "insert_front": 2680.6,
    "reverse_at_end": 2260.7,
    "height_first": 2379.1,
    "one_list": 2272.1
   },
   {
    "n": 100,
    "insert_front": 11492.1,
    "reverse_at_end": 7388,
    "height_first": 8479.2,
    "one_list": 8247.5
   },
   {
    "n": 1000,
    "insert_front": 421621.3,
    "reverse_at_end": 59528.5,
    "height_first": 83740,
    "one_list": 74606
   },
   {
    "n": 2000,
    "insert_front": 1750207.4,
    "reverse_at_end": 108404.9,
    "height_first": 169056.4,
    "one_list": 143578.8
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
     "Level-order traversal",
     "obilazak-po-nivoima.html"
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
     "clone",
     "clone.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
