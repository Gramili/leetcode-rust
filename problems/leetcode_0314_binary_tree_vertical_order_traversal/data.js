// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "column_map": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::{BTreeMap, VecDeque};\nuse std::rc::Rc;\n\npub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    // Uređena mapa: kolone na kraju izlaze od najmanje ka najvećoj.\n    let mut columns: BTreeMap<i32, Vec<i32>> = BTreeMap::new();\n    let mut queue: VecDeque<(Rc<RefCell<TreeNode>>, i32)> = VecDeque::with_capacity(100);\n    queue.extend(root.map(|node| (node, 0)));\n    while let Some((node, col)) = queue.pop_front() {\n        let node = node.borrow();\n        // Red ide odozgo nadole i sleva nadesno, pa je i svaki spisak\n        // odmah u traženom poretku.\n        columns.entry(col).or_default().push(node.val);\n        queue.extend(node.left.clone().map(|left| (left, col - 1)));\n        queue.extend(node.right.clone().map(|right| (right, col + 1)));\n    }\n    columns.into_values().collect()\n}\n",
  "count_first": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    let Some(root) = root else { return Vec::new() };\n    // Spisak je i red čekanja: ništa se ne briše, samo `head` ide napred.\n    // Mesto za 100 čvorova odmah, jer ih po zadatku više i nema.\n    let mut nodes = Vec::with_capacity(100);\n    nodes.push((root, 0_i32));\n    let (mut low, mut high) = (0, 0);\n    let mut head = 0;\n    while let Some((node, col)) = nodes.get(head) {\n        head += 1;\n        let col = *col;\n        low = low.min(col);\n        high = high.max(col);\n        // Deca se prvo izvade, jer dok se čvor čita spisak ne sme da raste.\n        let (left, right) = {\n            let node = node.borrow();\n            (node.left.clone(), node.right.clone())\n        };\n        nodes.extend(left.map(|left| (left, col - 1)));\n        nodes.extend(right.map(|right| (right, col + 1)));\n    }\n    // Prvo se izbroji koliko koja kolona ima, pa svaka zauzme tačno toliko.\n    let mut sizes = vec![0; (high - low + 1) as usize];\n    for &(_, col) in &nodes {\n        sizes[(col - low) as usize] += 1;\n    }\n    let mut columns: Vec<_> = sizes.into_iter().map(Vec::with_capacity).collect();\n    // Spisak je po nivoima, sleva nadesno, i taj poredak ostaje u koloni.\n    for (node, col) in nodes {\n        columns[(col - low) as usize].push(node.borrow().val);\n    }\n    columns\n}\n",
  "sort_all": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    fn visit(node: &Tree, col: i32, row: i32, seen: &mut Vec<(i32, i32, i32)>) {\n        let Some(node) = node else { return };\n        let node = node.borrow();\n        seen.push((col, row, node.val));\n        // Levo pre desnog: na istoj dubini levlji čvor uđe u spisak ranije.\n        visit(&node.left, col - 1, row + 1, seen);\n        visit(&node.right, col + 1, row + 1, seen);\n    }\n\n    let mut seen = Vec::new();\n    visit(&root, 0, 0, &mut seen);\n    // Vrednost ne sme u ključ. Kad su i kolona i dubina iste, stabilno\n    // sortiranje ostavi redosled obilaska, a to je baš sleva nadesno.\n    seen.sort_by_key(|&(col, row, _)| (col, row));\n    // Jednake kolone su sada jedna do druge.\n    seen.chunk_by(|a, b| a.0 == b.0)\n        .map(|column| column.iter().map(|&(_, _, val)| val).collect())\n        .collect()\n}\n",
  "two_ends": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    let mut columns: VecDeque<Vec<i32>> = VecDeque::new();\n    // Koliko je kolona dodato levo od korena; toliko je i mesto korena.\n    let mut shift = 0;\n    let mut queue: VecDeque<(Rc<RefCell<TreeNode>>, i32)> = VecDeque::with_capacity(100);\n    queue.extend(root.map(|node| (node, 0)));\n    while let Some((node, col)) = queue.pop_front() {\n        let node = node.borrow();\n        // Roditelj je bio ranije, u susednoj koloni. Zato nova kolona može\n        // da nedostaje samo na jednom od krajeva, i to tačno jedna.\n        if col + shift < 0 {\n            columns.push_front(Vec::new());\n            shift += 1;\n        } else if (col + shift) as usize == columns.len() {\n            columns.push_back(Vec::new());\n        }\n        columns[(col + shift) as usize].push(node.val);\n        queue.extend(node.left.clone().map(|left| (left, col - 1)));\n        queue.extend(node.right.clone().map(|right| (right, col + 1)));\n    }\n    columns.into()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "sort_all": 682.3,
    "column_map": 715.1,
    "two_ends": 633,
    "count_first": 587.5
   },
   {
    "n": 30,
    "sort_all": 1686.6,
    "column_map": 1693,
    "two_ends": 1473,
    "count_first": 1137.2
   },
   {
    "n": 100,
    "sort_all": 5050.1,
    "column_map": 5260.8,
    "two_ends": 4223.9,
    "count_first": 2406.6
   },
   {
    "n": 1000,
    "sort_all": 45023.8,
    "column_map": 44294.2,
    "two_ends": 30714.2,
    "count_first": 19179.9
   }
  ],
  "full": [
   {
    "n": 10,
    "sort_all": 600.3,
    "column_map": 636.1,
    "two_ends": 546.2,
    "count_first": 502.9
   },
   {
    "n": 30,
    "sort_all": 1135.5,
    "column_map": 1419.9,
    "two_ends": 1213.3,
    "count_first": 897.9
   },
   {
    "n": 100,
    "sort_all": 3823.7,
    "column_map": 3923.5,
    "two_ends": 3472.1,
    "count_first": 2070.8
   },
   {
    "n": 1000,
    "sort_all": 28726.5,
    "column_map": 32503.1,
    "two_ends": 25588.3,
    "count_first": 14752.1
   }
  ],
  "chain": [
   {
    "n": 10,
    "sort_all": 879.5,
    "column_map": 899.8,
    "two_ends": 851.2,
    "count_first": 669.4
   },
   {
    "n": 30,
    "sort_all": 2274.7,
    "column_map": 3034.6,
    "two_ends": 2338.4,
    "count_first": 1759.8
   },
   {
    "n": 100,
    "sort_all": 7874.5,
    "column_map": 9470.6,
    "two_ends": 7506.5,
    "count_first": 5750.8
   },
   {
    "n": 1000,
    "sort_all": 66734.3,
    "column_map": 99935.4,
    "two_ends": 67818.5,
    "count_first": 57193.8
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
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
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "BTreeMap",
     "btreemap.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "into_values",
     "into-values.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
