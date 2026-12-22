// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "current_and_next": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Prazan koren daje prazan nivo, pa se petlja ni ne pokrene.\n    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        // Širina nivoa je poznata, pa se mesto zauzima jednom i tačno.\n        let mut level = Vec::with_capacity(current.len());\n        // drain iznosi čvorove, a praznom nizu ostavlja zauzetu memoriju.\n        for node in current.drain(..) {\n            let node = node.borrow();\n            level.push(node.val);\n            // Deca idu u drugi niz, pa se dva nivoa nikad ne pomešaju.\n            // clone pravi novu vezu ka detetu, a ne novo dete.\n            next.extend(node.left.clone());\n            next.extend(node.right.clone());\n        }\n        out.push(level);\n        // Sledeći nivo postaje tekući, a ispražnjeni niz se puni iznova.\n        mem::swap(&mut current, &mut next);\n    }\n    out\n}\n",
  "from_the_root": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Dopisuje vrednosti čvorova koji su tačno `below` koraka ispod.\n    fn collect(spot: &Tree, below: usize, level: &mut Vec<i32>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        if below == 0 {\n            // Stiglo se do tražene dubine, pa se niže i ne gleda.\n            level.push(node.val);\n            return;\n        }\n        // Iz ugla deteta je traženi nivo za jedan korak bliži.\n        collect(&node.left, below - 1, level);\n        collect(&node.right, below - 1, level);\n    }\n\n    let mut out = Vec::new();\n    loop {\n        // Broj gotovih nivoa je ujedno i dubina sledećeg.\n        let mut level = Vec::new();\n        collect(&root, out.len(), &mut level);\n        // Prazan nivo znači da ni dublje nema nikoga, jer bi čvor tamo\n        // morao da ima roditelja ovde.\n        if level.is_empty() {\n            return out;\n        }\n        out.push(level);\n    }\n}\n",
  "queue": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Prazan koren ne ulazi u red, pa se petlja ni ne pokrene.\n    let mut queue: VecDeque<_> = root.into_iter().collect();\n\n    while !queue.is_empty() {\n        // Sada su u redu svi čvorovi jednog nivoa i niko drugi. Broj mora\n        // da se zapamti pre petlje, jer u njoj već ulaze njihova deca.\n        let count = queue.len();\n        let mut level = Vec::with_capacity(count);\n        for _ in 0..count {\n            let Some(node) = queue.pop_front() else {\n                break;\n            };\n            let node = node.borrow();\n            level.push(node.val);\n            // Deca idu na kraj, iza svih koji su još na ovom nivou.\n            // clone pravi novu vezu ka detetu, a ne novo dete.\n            queue.extend(node.left.clone());\n            queue.extend(node.right.clone());\n        }\n        out.push(level);\n    }\n    out\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    fn visit(spot: &Tree, depth: usize, out: &mut Vec<Vec<i32>>) {\n        // Prazno mesto ne pripada nijednom nivou.\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        // Prvi dolazak na ovu dubinu. Roditelj je već upisan, pa nedostaje\n        // tačno jedan red, nikad dva.\n        if depth == out.len() {\n            out.push(Vec::new());\n        }\n        // Čvor ne mora da čeka susede: dubina kaže u koji red ide.\n        out[depth].push(node.val);\n        // Levo pre desnog, i zato je svaki red uređen sleva nadesno.\n        visit(&node.left, depth + 1, out);\n        visit(&node.right, depth + 1, out);\n    }\n\n    let mut out = Vec::new();\n    visit(&root, 0, &mut out);\n    out\n}\n",
  "sort_by_depth": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Spisak parova (dubina, vrednost), uvek levo podstablo pre desnog.\n    fn visit(spot: &Tree, depth: usize, pairs: &mut Vec<(usize, i32)>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        pairs.push((depth, node.val));\n        visit(&node.left, depth + 1, pairs);\n        visit(&node.right, depth + 1, pairs);\n    }\n\n    let mut pairs = Vec::new();\n    visit(&root, 0, &mut pairs);\n\n    // Poredi se samo dubina. Sortiranje je stabilno: jednaki ostaju u\n    // zatečenom redosledu, a to je redosled sleva nadesno.\n    pairs.sort_by_key(|&(depth, _)| depth);\n\n    // Parovi iste dubine su sada jedan pored drugog.\n    pairs\n        .chunk_by(|a, b| a.0 == b.0)\n        .map(|level| level.iter().map(|&(_, val)| val).collect())\n        .collect()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "from_the_root": 192.4,
    "sort_by_depth": 193.8,
    "queue": 217.1,
    "recursive": 164.6,
    "current_and_next": 224.5
   },
   {
    "n": 10,
    "from_the_root": 686.6,
    "sort_by_depth": 667.7,
    "queue": 593.8,
    "recursive": 429.6,
    "current_and_next": 589.8
   },
   {
    "n": 30,
    "from_the_root": 2320.1,
    "sort_by_depth": 1954.3,
    "queue": 1462.5,
    "recursive": 1114.1,
    "current_and_next": 1276.9
   },
   {
    "n": 100,
    "from_the_root": 8903.6,
    "sort_by_depth": 5196.6,
    "queue": 3684.7,
    "recursive": 3224.6,
    "current_and_next": 3032.6
   },
   {
    "n": 1000,
    "from_the_root": 127615.5,
    "sort_by_depth": 31682.3,
    "queue": 27342.1,
    "recursive": 23741,
    "current_and_next": 17062.5
   },
   {
    "n": 2000,
    "from_the_root": 314194.4,
    "sort_by_depth": 61237.5,
    "queue": 50777.8,
    "recursive": 42956.1,
    "current_and_next": 32691.4
   }
  ],
  "full": [
   {
    "n": 3,
    "from_the_root": 148.3,
    "sort_by_depth": 166,
    "queue": 225.3,
    "recursive": 133.1,
    "current_and_next": 188.1
   },
   {
    "n": 10,
    "from_the_root": 338,
    "sort_by_depth": 429.4,
    "queue": 390.5,
    "recursive": 263.7,
    "current_and_next": 367.7
   },
   {
    "n": 30,
    "from_the_root": 754.1,
    "sort_by_depth": 991.3,
    "queue": 949,
    "recursive": 756.6,
    "current_and_next": 858.6
   },
   {
    "n": 100,
    "from_the_root": 2288.6,
    "sort_by_depth": 3965.9,
    "queue": 2464.4,
    "recursive": 2042.5,
    "current_and_next": 1870.7
   },
   {
    "n": 1000,
    "from_the_root": 20339.7,
    "sort_by_depth": 21588.5,
    "queue": 19404.5,
    "recursive": 14670.3,
    "current_and_next": 12182.4
   },
   {
    "n": 2000,
    "from_the_root": 39928.8,
    "sort_by_depth": 43481.3,
    "queue": 38487,
    "recursive": 28129,
    "current_and_next": 23948.4
   }
  ],
  "chain": [
   {
    "n": 3,
    "from_the_root": 202.9,
    "sort_by_depth": 204,
    "queue": 208.2,
    "recursive": 172.7,
    "current_and_next": 232.5
   },
   {
    "n": 10,
    "from_the_root": 1140.5,
    "sort_by_depth": 910.3,
    "queue": 810.3,
    "recursive": 724.5,
    "current_and_next": 791.8
   },
   {
    "n": 30,
    "from_the_root": 6320.9,
    "sort_by_depth": 2424.2,
    "queue": 2369.9,
    "recursive": 2212.3,
    "current_and_next": 2317.7
   },
   {
    "n": 100,
    "from_the_root": 55326.9,
    "sort_by_depth": 7796,
    "queue": 7752.9,
    "recursive": 7367.8,
    "current_and_next": 7201.4
   },
   {
    "n": 1000,
    "from_the_root": 5413346,
    "sort_by_depth": 62586.4,
    "queue": 62731.9,
    "recursive": 63314.7,
    "current_and_next": 59231.2
   },
   {
    "n": 2000,
    "from_the_root": 23595182.4,
    "sort_by_depth": 115883.3,
    "queue": 114669.1,
    "recursive": 112894.9,
    "current_and_next": 107240.6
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
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "Vec::drain",
     "drain.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
