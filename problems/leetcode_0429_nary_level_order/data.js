// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "current_and_next": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::mem;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Prazan koren daje prazan nivo, pa se petlja ni ne pokrene.\n    let mut current: Vec<Rc<RefCell<NaryNode>>> = root.into_iter().collect();\n    let mut next = Vec::new();\n\n    while !current.is_empty() {\n        // Širina nivoa je poznata, pa se mesto zauzima jednom i tačno.\n        let mut level = Vec::with_capacity(current.len());\n        // drain iznosi čvorove, a praznom nizu ostavlja zauzetu memoriju.\n        for node in current.drain(..) {\n            let node = node.borrow();\n            level.push(node.val);\n            // Cela grupa dece odjednom, u drugi niz. Kopiraju se veze, a\n            // ne čvorovi.\n            next.extend_from_slice(&node.children);\n        }\n        out.push(level);\n        // Sledeći nivo postaje tekući, a ispražnjeni niz se puni iznova.\n        mem::swap(&mut current, &mut next);\n    }\n    out\n}\n",
  "queue": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Prazan koren ne ulazi u red, pa se petlja ni ne pokrene.\n    let mut queue: VecDeque<_> = root.into_iter().collect();\n\n    while !queue.is_empty() {\n        // Sada su u redu svi čvorovi jednog nivoa i niko drugi. Broj mora\n        // da se zapamti pre petlje, jer u njoj već ulaze njihova deca.\n        let count = queue.len();\n        let mut level = Vec::with_capacity(count);\n        for _ in 0..count {\n            let Some(node) = queue.pop_front() else {\n                break;\n            };\n            let node = node.borrow();\n            level.push(node.val);\n            // Sva deca idu na kraj, iza onih koji su još na ovom nivou.\n            queue.extend(node.children.iter().cloned());\n        }\n        out.push(level);\n    }\n    out\n}\n",
  "recursive": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {\n    fn visit(node: &NaryNode, depth: usize, out: &mut Vec<Vec<i32>>) {\n        // Prvi dolazak na ovu dubinu. Roditelj je već upisan, pa nedostaje\n        // tačno jedan red, nikad dva.\n        if depth == out.len() {\n            out.push(Vec::new());\n        }\n        // Čvor ne mora da čeka susede: dubina kaže u koji red ide.\n        out[depth].push(node.val);\n        // Deca redom, i zato je svaki nivo uređen sleva nadesno.\n        for child in &node.children {\n            visit(&child.borrow(), depth + 1, out);\n        }\n    }\n\n    let mut out = Vec::new();\n    // Samo koren može da nedostaje; u spisku dece praznih mesta nema.\n    if let Some(root) = root {\n        visit(&root.borrow(), 0, &mut out);\n    }\n    out\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "queue": 606.7,
    "recursive": 417.5,
    "current_and_next": 528.5
   },
   {
    "n": 100,
    "queue": 2929.5,
    "recursive": 3222.6,
    "current_and_next": 2656.2
   },
   {
    "n": 1000,
    "queue": 20371.6,
    "recursive": 23528.2,
    "current_and_next": 15061.9
   },
   {
    "n": 10000,
    "queue": 262607.8,
    "recursive": 259824.8,
    "current_and_next": 178740.6
   }
  ],
  "deep": [
   {
    "n": 10,
    "queue": 778.6,
    "recursive": 770.4,
    "current_and_next": 798.5
   },
   {
    "n": 100,
    "queue": 7333.7,
    "recursive": 7723.6,
    "current_and_next": 7191.6
   },
   {
    "n": 1000,
    "queue": 64195.5,
    "recursive": 69578.9,
    "current_and_next": 63511.5
   },
   {
    "n": 10000,
    "queue": 171943.1,
    "recursive": 330773,
    "current_and_next": 122692.7
   }
  ],
  "wide": [
   {
    "n": 10,
    "queue": 333.2,
    "recursive": 276.5,
    "current_and_next": 247.8
   },
   {
    "n": 100,
    "queue": 1610,
    "recursive": 1141.2,
    "current_and_next": 978.1
   },
   {
    "n": 1000,
    "queue": 14172.7,
    "recursive": 8759.1,
    "current_and_next": 9406.6
   },
   {
    "n": 10000,
    "queue": 157131.1,
    "recursive": 80401.6,
    "current_and_next": 105558.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "N-ary tree",
     "stablo-sa-vise-dece.html"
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
     "N-ary tree",
     "stablo-sa-vise-dece.html"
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
     "if let",
     "if-let.html"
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
     "Slice",
     "isecak.html"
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
