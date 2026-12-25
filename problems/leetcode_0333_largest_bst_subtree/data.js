// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// (najmanja, najveća, broj čvorova), ili None ako nije stablo pretrage.\n    fn check(spot: &Tree, best: &mut i32) -> Option<(i32, i32, i32)> {\n        let Some(node) = spot else {\n            // Prazno ne sme nikome da smeta: najmanja mu je veća od svih, a\n            // najveća manja od svih.\n            return Some((i32::MAX, i32::MIN, 0));\n        };\n        let node = node.borrow();\n        // Prvo oba poziva, pa tek onda upitnik. Sa upitnikom odmah iza\n        // levog poziva desna strana se ne bi ni pregledala.\n        let left = check(&node.left, best);\n        let right = check(&node.right, best);\n        let (left_min, left_max, left_size) = left?;\n        let (right_min, right_max, right_size) = right?;\n\n        // Važne su samo dve vrednosti: najveća levo i najmanja desno.\n        if left_max >= node.val || right_min <= node.val {\n            return None;\n        }\n        let size = left_size + right_size + 1;\n        *best = size.max(*best);\n        // Sam čvor je krajnji samo kad sa te strane nema nikoga.\n        Some((left_min.min(node.val), right_max.max(node.val), size))\n    }\n\n    let mut best = 0;\n    // Šta je javio sam koren nije važno, najbolji je već upisan.\n    check(&root, &mut best);\n    best\n}\n",
  "rising_run": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n/// Šta se zna o vrednostima koje su do sada pročitane.\nstruct Walk {\n    /// Koliko ih je pročitano; to je i mesto sledeće.\n    count: i32,\n    /// Poslednja pročitana vrednost.\n    last: i32,\n    /// Mesto na kom je počeo rastući deo koji još traje.\n    run_start: i32,\n    best: i32,\n}\n\npub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Dobija čvor koji postoji: za prazna mesta se poziv i ne otvara.\n    fn visit(node: &RefCell<TreeNode>, walk: &mut Walk) {\n        let node = node.borrow();\n        // Ovde počinje deo niza koji pripada ovom podstablu.\n        let first = walk.count;\n        if let Some(left) = &node.left {\n            visit(left, walk);\n        }\n        if node.val <= walk.last {\n            // Rast je prekinut, i nov rastući deo počinje ovom vrednošću.\n            walk.run_start = walk.count;\n        }\n        walk.last = node.val;\n        walk.count += 1;\n        if let Some(right) = &node.right {\n            visit(right, walk);\n        }\n        // Poslednja pročitana je poslednja i u ovom podstablu. Ono raste\n        // od početka do kraja ako rast traje još od mesta first ili ranije.\n        if walk.run_start <= first {\n            walk.best = walk.best.max(walk.count - first);\n        }\n    }\n\n    let mut walk = Walk {\n        count: 0,\n        last: i32::MIN,\n        run_start: 0,\n        best: 0,\n    };\n    if let Some(root) = &root {\n        visit(root, &mut walk);\n    }\n    walk.best\n}\n",
  "top_down": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Broj čvorova, ili None ako neki čvor izlazi iz svojih granica.\n    fn size_within(spot: &Tree, low: i32, high: i32) -> Option<i32> {\n        let Some(node) = spot else {\n            return Some(0);\n        };\n        let node = node.borrow();\n        // Obe granice su isključene, jer jednake vrednosti nisu dozvoljene.\n        if node.val <= low || node.val >= high {\n            return None;\n        }\n        // Upitnik prekida celu proveru čim jedna strana nije u redu.\n        let left = size_within(&node.left, low, node.val)?;\n        let right = size_within(&node.right, node.val, high)?;\n        Some(left + right + 1)\n    }\n\n    fn largest(spot: &Tree) -> i32 {\n        let Some(node) = spot else {\n            return 0;\n        };\n        // Vrednosti su do 10^4, pa krajevi tipa znače \"bez granice\".\n        if let Some(size) = size_within(spot, i32::MIN, i32::MAX) {\n            // Sve ispod je manje od ovoga, pa tamo ne treba ni gledati.\n            return size;\n        }\n        let node = node.borrow();\n        largest(&node.left).max(largest(&node.right))\n    }\n\n    largest(&root)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "top_down": 204.8,
    "bottom_up": 147.1,
    "rising_run": 122.2,
    "bottom_up_skip": 151.2
   },
   {
    "n": 100,
    "top_down": 2388.9,
    "bottom_up": 1861.5,
    "rising_run": 1604.9,
    "bottom_up_skip": 1831.6
   },
   {
    "n": 1000,
    "top_down": 23926.7,
    "bottom_up": 18266.2,
    "rising_run": 15690.3,
    "bottom_up_skip": 18355
   },
   {
    "n": 10000,
    "top_down": 235623.5,
    "bottom_up": 180370.2,
    "rising_run": 166671.5,
    "bottom_up_skip": 183097.4
   }
  ],
  "spoiled": [
   {
    "n": 10,
    "top_down": 237.7,
    "bottom_up": 167.1,
    "rising_run": 133.4,
    "bottom_up_skip": 165.3
   },
   {
    "n": 100,
    "top_down": 2657.9,
    "bottom_up": 1778.7,
    "rising_run": 1511.2,
    "bottom_up_skip": 1742
   },
   {
    "n": 1000,
    "top_down": 29247.3,
    "bottom_up": 17411.8,
    "rising_run": 14156.6,
    "bottom_up_skip": 17605.3
   },
   {
    "n": 10000,
    "top_down": 306057.3,
    "bottom_up": 177143.8,
    "rising_run": 144234.7,
    "bottom_up_skip": 174633
   }
  ],
  "whole": [
   {
    "n": 10,
    "top_down": 132.1,
    "bottom_up": 159.7,
    "rising_run": 124.3,
    "bottom_up_skip": 159
   },
   {
    "n": 100,
    "top_down": 1431.5,
    "bottom_up": 1755.4,
    "rising_run": 1383.2,
    "bottom_up_skip": 1770.3
   },
   {
    "n": 1000,
    "top_down": 14319.3,
    "bottom_up": 17421.7,
    "rising_run": 15675,
    "bottom_up_skip": 17292.9
   },
   {
    "n": 10000,
    "top_down": 141181.4,
    "bottom_up": 171354.1,
    "rising_run": 137267.7,
    "bottom_up_skip": 173707.7
   }
  ],
  "chain": [
   {
    "n": 10,
    "top_down": 370.9,
    "bottom_up": 85.5,
    "rising_run": 73,
    "bottom_up_skip": 90
   },
   {
    "n": 100,
    "top_down": 32409.9,
    "bottom_up": 1041,
    "rising_run": 764.2,
    "bottom_up_skip": 1069.3
   },
   {
    "n": 1000,
    "top_down": 3519691.2,
    "bottom_up": 11399.4,
    "rising_run": 9272.2,
    "bottom_up_skip": 11507.7
   },
   {
    "n": 10000,
    "top_down": 463049931,
    "bottom_up": 113962.4,
    "rising_run": 102366,
    "bottom_up_skip": 132060.3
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
    ],
    [
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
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
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Binary tree",
     "binarno-stablo.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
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
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ]
   ]
  ]
 ]
};
