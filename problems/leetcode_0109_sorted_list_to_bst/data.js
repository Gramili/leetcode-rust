// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "as_array": "use leetcode_types::{ListNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_list_to_bst(\n    // Uređena lista; prazna je None.\n    head: Option<Box<ListNode>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Srednji element je koren, a delovi oko njega su podstabla.\n    fn build(values: &[i32]) -> Option<Rc<RefCell<TreeNode>>> {\n        let (left, rest) = values.split_at(values.len() / 2);\n        // Prazan deo nema prvi element, i upitnik vraća None.\n        let (&val, right) = rest.split_first()?;\n        Some(Rc::new(RefCell::new(TreeNode {\n            val,\n            left: build(left),\n            right: build(right),\n        })))\n    }\n\n    // Lista se pročita jednom, od početka do kraja. Pročitan čvor više ne\n    // treba, pa se odmah i oslobodi. Dužina se ne zna, a mesto za 64 broja\n    // štedi ponovna zauzimanja kod kratkih lista.\n    let mut values = Vec::with_capacity(64);\n    let mut node = head;\n    while let Some(current) = node {\n        values.push(current.val);\n        node = current.next;\n    }\n    build(&values)\n}\n",
  "in_order": "use leetcode_types::{ListNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_list_to_bst(\n    // Uređena lista; prazna je None.\n    head: Option<Box<ListNode>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    type List = Option<Box<ListNode>>;\n\n    // Pravi stablo od sledećih count čvorova liste. Promenljiva rest je\n    // zajednička za sve pozive: u njoj je uvek ono što još nije potrošeno.\n    fn build(count: usize, rest: &mut List) -> Option<Rc<RefCell<TreeNode>>> {\n        if count == 0 {\n            return None;\n        }\n        // Levo podstablo se pravi prvo, i potroši tačno count / 2 čvorova.\n        let left = build(count / 2, rest);\n        // Zato je sada na početku baš srednji. Skini ga sa liste.\n        let node = rest.take()?;\n        *rest = node.next;\n        let val = node.val;\n        // Ostatak, bez levih i bez srednjeg, pripada desnom podstablu.\n        let right = build(count - count / 2 - 1, rest);\n        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))\n    }\n\n    // Jedino što mora da se zna unapred je dužina liste.\n    let mut count = 0;\n    let mut node = &head;\n    while let Some(current) = node {\n        count += 1;\n        node = &current.next;\n    }\n    let mut rest = head;\n    build(count, &mut rest)\n}\n",
  "rotations": "use leetcode_types::{ListNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_list_to_bst(\n    // Uređena lista; prazna je None.\n    head: Option<Box<ListNode>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    // Jedan krug: niz desnu ivicu rotira count puta, svaki drugi čvor.\n    fn shorten(top: &Rc<RefCell<TreeNode>>, count: usize) -> Option<()> {\n        let mut above = top.clone();\n        for _ in 0..count {\n            let low = above.borrow_mut().right.take()?;\n            let high = low.borrow_mut().right.take()?;\n            // high ide gore, low postaje njegovo levo dete, a ono što je\n            // high imao levo prelazi desno od low.\n            low.borrow_mut().right = high.borrow_mut().left.take();\n            high.borrow_mut().left = Some(low);\n            above.borrow_mut().right = Some(high.clone());\n            above = high;\n        }\n        Some(())\n    }\n\n    // Pomoćni čvor iznad korena, da i koren bude nečije desno dete.\n    let top = Rc::new(RefCell::new(TreeNode::new(0)));\n    let mut last = top.clone();\n    let mut count = 0_usize;\n    let mut node = head;\n    while let Some(current) = node {\n        // Lista je uređena, pa je i lanac udesno ispravno stablo pretrage.\n        let next = Rc::new(RefCell::new(TreeNode::new(current.val)));\n        last.borrow_mut().right = Some(next.clone());\n        last = next;\n        count += 1;\n        node = current.next;\n    }\n\n    // Koliko čvorova staje u pune nivoe: 1, 3, 7, 15... Višak se rotira\n    // prvi, i on će činiti poslednji, nepotpun nivo.\n    let mut full = (1 << (count + 1).ilog2()) - 1;\n    shorten(&top, count - full);\n    // Svaki sledeći krug radi samo sa čvorovima koje je prethodni digao, a\n    // njih je upola manje.\n    while full > 1 {\n        full /= 2;\n        shorten(&top, full);\n    }\n    let root = top.borrow_mut().right.take()?;\n    Some(root)\n}\n",
  "slow_fast": "use leetcode_types::{ListNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sorted_list_to_bst(\n    // Uređena lista; prazna je None.\n    head: Option<Box<ListNode>>,\n) -> Option<Rc<RefCell<TreeNode>>> {\n    type Link<'a> = Option<&'a ListNode>;\n\n    // Da li su dva pokazivača na istom mestu? Vrednosti smeju da se\n    // ponavljaju, pa se porede adrese. Kraj liste je None.\n    fn same(a: Link, b: Link) -> bool {\n        let address = |node| node as *const ListNode;\n        a.map(address) == b.map(address)\n    }\n\n    // Pravi stablo od čvorova počev od start, a end više nije u delu.\n    fn build(start: Link, end: Link) -> Option<Rc<RefCell<TreeNode>>> {\n        if same(start, end) {\n            return None;\n        }\n        // Brzi pravi dva koraka dok spori pravi jedan. Kad brzi stigne do\n        // kraja dela, spori je na sredini.\n        let (mut slow, mut fast) = (start?, start);\n        while !same(fast, end) {\n            fast = fast?.next.as_deref();\n            if same(fast, end) {\n                break;\n            }\n            fast = fast?.next.as_deref();\n            slow = slow.next.as_deref()?;\n        }\n\n        Some(Rc::new(RefCell::new(TreeNode {\n            val: slow.val,\n            left: build(start, Some(slow)),\n            right: build(slow.next.as_deref(), end),\n        })))\n    }\n\n    build(head.as_deref(), None)\n}\n"
 },
 "bench": {
  "packed": [
   {
    "n": 1,
    "as_array": 71.2,
    "slow_fast": 57.9,
    "rotations": 79.9,
    "in_order": 56.8
   },
   {
    "n": 3,
    "as_array": 157.2,
    "slow_fast": 145.2,
    "rotations": 169.8,
    "in_order": 141.9
   },
   {
    "n": 10,
    "as_array": 533,
    "slow_fast": 568.8,
    "rotations": 571.6,
    "in_order": 573.6
   },
   {
    "n": 100,
    "as_array": 6062.3,
    "slow_fast": 7771.5,
    "rotations": 6474.8,
    "in_order": 6715.4
   },
   {
    "n": 1000,
    "as_array": 58622.6,
    "slow_fast": 83861.3,
    "rotations": 67899,
    "in_order": 67104.6
   },
   {
    "n": 10000,
    "as_array": 603734.6,
    "slow_fast": 949818.7,
    "rotations": 711132.8,
    "in_order": 665214.5
   },
   {
    "n": 20000,
    "as_array": 1229272.6,
    "slow_fast": 1968055,
    "rotations": 1415963.2,
    "in_order": 1318120.2
   }
  ],
  "scattered": [
   {
    "n": 1,
    "as_array": 71.1,
    "slow_fast": 55.2,
    "rotations": 80.2,
    "in_order": 54.1
   },
   {
    "n": 3,
    "as_array": 157.9,
    "slow_fast": 145,
    "rotations": 171.2,
    "in_order": 145.2
   },
   {
    "n": 10,
    "as_array": 629,
    "slow_fast": 660.1,
    "rotations": 658.2,
    "in_order": 625
   },
   {
    "n": 100,
    "as_array": 8463.5,
    "slow_fast": 10820,
    "rotations": 8847.8,
    "in_order": 9091.5
   },
   {
    "n": 1000,
    "as_array": 79915.5,
    "slow_fast": 131888.9,
    "rotations": 90793.9,
    "in_order": 91563.3
   },
   {
    "n": 10000,
    "as_array": 850101.7,
    "slow_fast": 1658632.8,
    "rotations": 927435.7,
    "in_order": 952903.2
   },
   {
    "n": 20000,
    "as_array": 1693545.7,
    "slow_fast": 3227383.5,
    "rotations": 1923149,
    "in_order": 1876474.7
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
     "Linked list",
     "povezana-lista.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
    ],
    [
     "Tree rotation",
     "rotacija-stabla.html"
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
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
    [
     "Binary tree",
     "binarno-stablo.html"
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "&mut Option",
     "mut-option.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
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
     "split_at",
     "split-at.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "take",
     "take.html"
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
