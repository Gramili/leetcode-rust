// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "sort_all": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {\n    // Kojim redom se čvorovi obilaze ovde nije važno.\n    let mut waiting: Vec<_> = root.into_iter().collect();\n    let mut values = Vec::new();\n    while let Some(node) = waiting.pop() {\n        let node = node.borrow();\n        values.push(node.val);\n        waiting.extend(node.left.clone());\n        waiting.extend(node.right.clone());\n    }\n    let away = |val: &i32| (f64::from(*val) - target).abs();\n    // f64 nema potpun red, pa se ne može uređivati bez total_cmp.\n    values.sort_unstable_by(|a, b| away(a).total_cmp(&away(b)));\n    values.truncate(k as usize);\n    values\n}\n",
  "two_stacks": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {\n    // Mesto za 16 čvorova: uravnoteženo stablo od 10⁴ čvorova ima 14 nivoa.\n    // Vrh prvog je najveća vrednost koja nije iznad cilja, a vrh drugog\n    // najmanja koja jeste.\n    let (mut lower, mut upper) = (Vec::with_capacity(16), Vec::with_capacity(16));\n    let mut spot = root;\n    while let Some(node) = spot {\n        let val = node.borrow().val;\n        if f64::from(val) <= target {\n            spot = node.borrow().right.clone();\n            lower.push(node);\n        } else {\n            spot = node.borrow().left.clone();\n            upper.push(node);\n        }\n    }\n\n    // Udaljenost vrha; potrošena strana je beskonačno daleko.\n    let away = |stack: &Vec<Rc<RefCell<TreeNode>>>| match stack.last() {\n        Some(node) => (f64::from(node.borrow().val) - target).abs(),\n        None => f64::INFINITY,\n    };\n    let (mut below, mut above) = (away(&lower), away(&upper));\n    let mut answer = Vec::with_capacity(k as usize);\n    for _ in 0..k {\n        if below <= above {\n            let Some(node) = lower.pop() else { break };\n            answer.push(node.borrow().val);\n            // Prethodnik: jednom levo, pa desno dok može.\n            let mut spot = node.borrow().left.clone();\n            while let Some(node) = spot {\n                spot = node.borrow().right.clone();\n                lower.push(node);\n            }\n            below = away(&lower);\n        } else {\n            let Some(node) = upper.pop() else { break };\n            answer.push(node.borrow().val);\n            // Sledbenik: jednom desno, pa levo dok može.\n            let mut spot = node.borrow().right.clone();\n            while let Some(node) = spot {\n                spot = node.borrow().left.clone();\n                upper.push(node);\n            }\n            above = away(&upper);\n        }\n    }\n    answer\n}\n",
  "window": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\npub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let away = |val: i32| (f64::from(val) - target).abs();\n    // Poslednjih k viđenih vrednosti, od najmanje do najveće.\n    let mut window = VecDeque::with_capacity(k);\n    // Uravnoteženo stablo od 10⁴ čvorova ima 14 nivoa, pa ovo ne raste.\n    let mut stack = Vec::with_capacity(16);\n    let mut spot = root;\n    loop {\n        // Levo dok može: manje vrednosti idu prve.\n        while let Some(node) = spot {\n            spot = node.borrow().left.clone();\n            stack.push(node);\n        }\n        // Prazan stek: obiđeno je celo stablo.\n        let Some(node) = stack.pop() else { break };\n        let val = node.borrow().val;\n        if window.len() == k {\n            // Najmanja u prozoru je jedina koju nova sme da zameni.\n            if away(val) >= away(window[0]) {\n                break;\n            }\n            window.pop_front();\n        }\n        window.push_back(val);\n        spot = node.borrow().right.clone();\n    }\n    window.into()\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "sort_all": 329.7,
    "window": 143.7,
    "two_stacks": 156.2
   },
   {
    "n": 100,
    "sort_all": 2441.4,
    "window": 630,
    "two_stacks": 166.8
   },
   {
    "n": 1000,
    "sort_all": 27701.9,
    "window": 5609.2,
    "two_stacks": 225.5
   },
   {
    "n": 10000,
    "sort_all": 358952.7,
    "window": 88935,
    "two_stacks": 230.1
   }
  ],
  "low": [
   {
    "n": 10,
    "sort_all": 350.7,
    "window": 94,
    "two_stacks": 118.1
   },
   {
    "n": 100,
    "sort_all": 2376.5,
    "window": 109.1,
    "two_stacks": 139.2
   },
   {
    "n": 1000,
    "sort_all": 26657.3,
    "window": 132.9,
    "two_stacks": 145.9
   },
   {
    "n": 10000,
    "sort_all": 364707.3,
    "window": 167.1,
    "two_stacks": 187.7
   }
  ],
  "half": [
   {
    "n": 10,
    "sort_all": 349.4,
    "window": 135,
    "two_stacks": 130.2
   },
   {
    "n": 100,
    "sort_all": 2479.3,
    "window": 963.6,
    "two_stacks": 728.8
   },
   {
    "n": 1000,
    "sort_all": 28438.5,
    "window": 8155.9,
    "two_stacks": 6584.5
   },
   {
    "n": 10000,
    "sort_all": 370083.1,
    "window": 122811.6,
    "two_stacks": 94816
   }
  ],
  "all": [
   {
    "n": 10,
    "sort_all": 344.9,
    "window": 146.7,
    "two_stacks": 173.7
   },
   {
    "n": 100,
    "sort_all": 2717.2,
    "window": 1019.2,
    "two_stacks": 1530
   },
   {
    "n": 1000,
    "sort_all": 27913.2,
    "window": 9898.6,
    "two_stacks": 13040.1
   },
   {
    "n": 10000,
    "sort_all": 359975.8,
    "window": 148411.6,
    "two_stacks": 185412.6
   }
  ],
  "chain": [
   {
    "n": 10,
    "sort_all": 291.5,
    "window": 125.9,
    "two_stacks": 131.7
   },
   {
    "n": 100,
    "sort_all": 2392.7,
    "window": 590.2,
    "two_stacks": 453.2
   },
   {
    "n": 1000,
    "sort_all": 27979.8,
    "window": 5426.6,
    "two_stacks": 3389.9
   },
   {
    "n": 10000,
    "sort_all": 399423.8,
    "window": 73997.9,
    "two_stacks": 82054.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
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
     "Sliding window",
     "klizni-prozor.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Tree successor",
     "sledbenik-u-stablu.html"
    ],
    [
     "Tree traversal",
     "obilazak-stabla.html"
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
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "f64",
     "f64.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ],
    [
     "truncate",
     "truncate.html"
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
