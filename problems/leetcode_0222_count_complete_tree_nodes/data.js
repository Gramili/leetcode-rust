// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "compare_heights": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Broj nivoa. U potpunom stablu je skroz leva grana uvek najduža, pa\n    // je dovoljno ići samo levo.\n    fn levels(node: &Tree) -> u32 {\n        match node {\n            Some(node) => 1 + levels(&node.borrow().left),\n            None => 0,\n        }\n    }\n\n    fn count(node: &Tree, height: u32) -> i32 {\n        let Some(node) = node else { return 0 };\n        let node = node.borrow();\n        // Levo podstablo počinje na istoj levoj grani, jedan nivo niže,\n        // pa se njegova visina ne meri ponovo.\n        let left = height - 1;\n        let right = levels(&node.right);\n        // Puno podstablo visine h ima 2^h - 1 čvorova. Zajedno sa ovim\n        // čvorom iznad njega to je tačno 2^h, dakle jedan pomeren bit.\n        if right == left {\n            // Poslednji nivo je stigao i do desne strane: levo je puno.\n            (1 << left) + count(&node.right, right)\n        } else {\n            // Desno je za nivo niže, dakle nema ništa na poslednjem: puno.\n            (1 << right) + count(&node.left, left)\n        }\n    }\n\n    count(&root, levels(&root))\n}\n",
  "full_walk": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    fn count(node: &Option<Rc<RefCell<TreeNode>>>) -> i32 {\n        let Some(node) = node else {\n            return 0;\n        };\n        let node = node.borrow();\n        // Radi za svako stablo, jer o obliku ništa ne pretpostavlja.\n        // Zato i ne može da preskoči nijedan čvor.\n        1 + count(&node.left) + count(&node.right)\n    }\n    count(&root)\n}\n",
  "last_level_search": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    // Koliko koraka ima od čvora do poslednjeg nivoa, skroz levo.\n    fn steps_down(node: &Rc<RefCell<TreeNode>>) -> u32 {\n        match &node.borrow().left {\n            Some(left) => 1 + steps_down(left),\n            None => 0,\n        }\n    }\n\n    // Da li je mesto popunjeno. Bitovi se čitaju od najvišeg ka najnižem.\n    fn is_filled(node: &Tree, place: i32, steps: u32) -> bool {\n        let Some(node) = node else { return false };\n        if steps == 0 {\n            return true;\n        }\n        let node = node.borrow();\n        // Nula vodi levo, a jedinica desno.\n        let goes_right = (place >> (steps - 1)) & 1 == 1;\n        let next = if goes_right { &node.right } else { &node.left };\n        is_filled(next, place, steps - 1)\n    }\n\n    let Some(top) = &root else { return 0 };\n    let steps = steps_down(top);\n    // Sva mesta pre low su popunjena, a sva od high nadalje prazna. Mesto\n    // 0 sigurno postoji, jer je do njega došlo merenje dubine.\n    let (mut low, mut high) = (1, 1 << steps);\n    while low < high {\n        let middle = (low + high) / 2;\n        if is_filled(&root, middle, steps) {\n            low = middle + 1;\n        } else {\n            high = middle;\n        }\n    }\n    // Iznad poslednjeg nivoa je puno stablo od 2^steps - 1 čvorova.\n    (1 << steps) - 1 + low\n}\n"
 },
 "bench": {
  "complete": [
   {
    "n": 10,
    "full_walk": 43.4,
    "compare_heights": 43.6,
    "last_level_search": 39
   },
   {
    "n": 100,
    "full_walk": 445.5,
    "compare_heights": 96.9,
    "last_level_search": 123.2
   },
   {
    "n": 127,
    "full_walk": 593.6,
    "compare_heights": 118.6,
    "last_level_search": 124.9
   },
   {
    "n": 128,
    "full_walk": 598.1,
    "compare_heights": 137,
    "last_level_search": 171.3
   },
   {
    "n": 1000,
    "full_walk": 5176.3,
    "compare_heights": 277,
    "last_level_search": 301.6
   },
   {
    "n": 1023,
    "full_walk": 5443.3,
    "compare_heights": 301.5,
    "last_level_search": 303.2
   },
   {
    "n": 1024,
    "full_walk": 5290.6,
    "compare_heights": 280.7,
    "last_level_search": 379.1
   },
   {
    "n": 10000,
    "full_walk": 62264,
    "compare_heights": 609.5,
    "last_level_search": 784
   },
   {
    "n": 32767,
    "full_walk": 290589.9,
    "compare_heights": 1170.7,
    "last_level_search": 1169.2
   },
   {
    "n": 32768,
    "full_walk": 294261.4,
    "compare_heights": 1103.1,
    "last_level_search": 1373.1
   },
   {
    "n": 50000,
    "full_walk": 452529.3,
    "compare_heights": 1154.8,
    "last_level_search": 1394.1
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Complete binary tree",
     "potpuno-binarno-stablo.html"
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
     "Binary representation",
     "binarni-zapis.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ]
   ]
  ]
 ]
};
