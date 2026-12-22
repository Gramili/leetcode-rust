// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bounds": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Kraće ime za mesto u kom čvor možda stoji.\n    type Link = Option<Rc<RefCell<TreeNode>>>;\n\n    // Obe granice su isključene: dozvoljeno je low < vrednost < high.\n    // Tip je i64, jer čvor sme da bude i najmanji i najveći i32, pa u i32\n    // ne postoji broj koji bi značio \"bez granice\".\n    fn valid(spot: &Link, low: i64, high: i64) -> bool {\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        let val = i64::from(node.val);\n\n        // Granice su postavili svi preci, ne samo roditelj. Jedno\n        // poređenje sa njima zato zamenjuje pregled celog podstabla.\n        low < val\n            && val < high\n            // Levo mora da bude manje od čvora, a donja granica ostaje.\n            && valid(&node.left, low, val)\n            // Desno mora da bude veće, a gornja granica ostaje.\n            && valid(&node.right, val, high)\n    }\n\n    valid(&root, i64::MIN, i64::MAX)\n}\n",
  "check_subtrees": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Kraće ime za mesto u kom čvor možda stoji.\n    type Link = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Da li svaka vrednost u podstablu ispunjava uslov?\n    fn all(spot: &Link, test: &impl Fn(i32) -> bool) -> bool {\n        // Prazno podstablo ispunjava svaki uslov: nema ko da ga prekrši.\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        test(node.val) && all(&node.left, test) && all(&node.right, test)\n    }\n\n    fn valid(spot: &Link) -> bool {\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n        let val = node.val;\n        // Nije dovoljno uporediti samo decu: i unuci moraju da budu na\n        // pravoj strani. Zato se proverava celo levo i celo desno.\n        all(&node.left, &|x| x < val)\n            && all(&node.right, &|x| x > val)\n            // Isto mora da važi i za svaki čvor ispod ovog.\n            && valid(&node.left)\n            && valid(&node.right)\n    }\n\n    valid(&root)\n}\n",
  "previous_value": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Kraće ime za mesto u kom čvor možda stoji.\n    type Link = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Vraća false čim naiđe na vrednost koja nije veća od prethodne.\n    fn grows(spot: &Link, previous: &mut Option<i32>) -> bool {\n        let Some(node) = spot else {\n            return true;\n        };\n        let node = node.borrow();\n\n        // Prvo levo podstablo. Posle njega je u previous njegova najveća\n        // vrednost, a ona mora da bude manja od ovog čvora.\n        grows(&node.left, previous)\n            // replace upiše novu vrednost, a vrati staru. Prvi čvor nema\n            // prethodnika, i tada je odgovor da je sve u redu.\n            && previous.replace(node.val).is_none_or(|p| p < node.val)\n            // && ne računa desnu stranu ako je leva već false, pa se od\n            // prve greške više ništa ne obilazi.\n            && grows(&node.right, previous)\n    }\n\n    grows(&root, &mut None)\n}\n",
  "sorted_list": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {\n    // Kraće ime za mesto u kom čvor možda stoji.\n    type Link = Option<Rc<RefCell<TreeNode>>>;\n\n    // Obilazak levo, čvor, desno. Isti je kao u zadatku 94.\n    fn collect(spot: &Link, values: &mut Vec<i32>) {\n        let Some(node) = spot else {\n            return;\n        };\n        let node = node.borrow();\n        collect(&node.left, values);\n        values.push(node.val);\n        collect(&node.right, values);\n    }\n\n    let mut values = Vec::new();\n    collect(&root, &mut values);\n\n    // Stablo je ispravno tačno onda kad je svaki broj manji od sledećeg.\n    // Poređenje je strogo, jer jednake vrednosti nisu dozvoljene.\n    values.windows(2).all(|pair| pair[0] < pair[1])\n}\n"
 },
 "bench": {
  "valid": [
   {
    "n": 3,
    "check_subtrees": 67.8,
    "sorted_list": 71.2,
    "previous_value": 37.1,
    "bounds": 36.2
   },
   {
    "n": 10,
    "check_subtrees": 433.7,
    "sorted_list": 271.8,
    "previous_value": 127.6,
    "bounds": 129.2
   },
   {
    "n": 100,
    "check_subtrees": 8655.7,
    "sorted_list": 1906.9,
    "previous_value": 1482.7,
    "bounds": 1371.1
   },
   {
    "n": 1000,
    "check_subtrees": 129704.5,
    "sorted_list": 16979.2,
    "previous_value": 14548.9,
    "bounds": 13478.1
   },
   {
    "n": 3000,
    "check_subtrees": 477052.6,
    "sorted_list": 51205.8,
    "previous_value": 43232.1,
    "bounds": 40748.1
   },
   {
    "n": 10000,
    "check_subtrees": 1942598.8,
    "sorted_list": 167221,
    "previous_value": 146428.5,
    "bounds": 136697.6
   }
  ],
  "chain": [
   {
    "n": 3,
    "check_subtrees": 58.9,
    "sorted_list": 59.7,
    "previous_value": 29,
    "bounds": 28.9
   },
   {
    "n": 10,
    "check_subtrees": 377.5,
    "sorted_list": 199.2,
    "previous_value": 68.6,
    "bounds": 72
   },
   {
    "n": 100,
    "check_subtrees": 28618.6,
    "sorted_list": 1238.9,
    "previous_value": 940.9,
    "bounds": 941.8
   },
   {
    "n": 1000,
    "check_subtrees": 3495163.2,
    "sorted_list": 12297,
    "previous_value": 9554,
    "bounds": 9430
   },
   {
    "n": 3000,
    "check_subtrees": 36509668.9,
    "sorted_list": 41990.6,
    "previous_value": 30648.9,
    "bounds": 30147.9
   },
   {
    "n": 10000,
    "check_subtrees": null,
    "sorted_list": 142264.4,
    "previous_value": 103979.3,
    "bounds": 104002.5
   }
  ],
  "broken": [
   {
    "n": 3,
    "check_subtrees": 34.8,
    "sorted_list": 70.7,
    "previous_value": 36.3,
    "bounds": 30.9
   },
   {
    "n": 10,
    "check_subtrees": 163.1,
    "sorted_list": 276.9,
    "previous_value": 88.3,
    "bounds": 66.1
   },
   {
    "n": 100,
    "check_subtrees": 2649.9,
    "sorted_list": 1813.1,
    "previous_value": 610,
    "bounds": 526.1
   },
   {
    "n": 1000,
    "check_subtrees": 36217.2,
    "sorted_list": 16215.1,
    "previous_value": 4991.7,
    "bounds": 4650
   },
   {
    "n": 3000,
    "check_subtrees": 129088.9,
    "sorted_list": 49507.3,
    "previous_value": 14922.3,
    "bounds": 14008.3
   },
   {
    "n": 10000,
    "check_subtrees": 458709.1,
    "sorted_list": 163651.7,
    "previous_value": 51302.2,
    "bounds": 46909.4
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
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
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Option::replace",
     "option-replace.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
