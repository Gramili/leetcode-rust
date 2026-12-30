// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "balanced": "use leetcode_types::{NaryNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n        /// Stablo čiji su listovi zadata braća, istim redom.\n        fn join(siblings: &[Rc<RefCell<NaryNode>>]) -> Option<Rc<RefCell<TreeNode>>> {\n            let mut out = TreeNode::new(0);\n            match siblings {\n                [] => return None,\n                [only] => {\n                    let only = only.borrow();\n                    // Pravi čvor: levo su deca, a desno ostaje prazno.\n                    out.val = only.val;\n                    out.left = join(&only.children);\n                }\n                _ => {\n                    // Pomoćni čvor; njegova vrednost ne znači ništa.\n                    let (first, second) = siblings.split_at(siblings.len() / 2);\n                    out.left = join(first);\n                    out.right = join(second);\n                }\n            }\n            Some(Rc::new(RefCell::new(out)))\n        }\n\n        join(&Vec::from_iter(root))\n    }\n\n    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {\n        /// Dopisuje u `out` sve prave čvorove ispod datog mesta.\n        fn split(at: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<Rc<RefCell<NaryNode>>>) {\n            let Some(at) = at else { return };\n            let at = at.borrow();\n            if at.right.is_some() {\n                // Pomoćni: obe polovine pripadaju istom roditelju.\n                split(&at.left, out);\n                split(&at.right, out);\n            } else {\n                let mut node = NaryNode::new(at.val);\n                split(&at.left, &mut node.children);\n                out.push(Rc::new(RefCell::new(node)));\n            }\n        }\n\n        let mut top = Vec::new();\n        split(&root, &mut top);\n        top.pop()\n    }\n}\n",
  "from_the_end": "use leetcode_types::{NaryNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n        // Popis redom „čvor, pa njegova deca“: vrednost, ima li dece i ima\n        // li sledećeg brata. Mesto za 64 se uzima odmah, zbog malih stabala.\n        let mut list = Vec::with_capacity(64);\n        let mut stack = Vec::with_capacity(64);\n        stack.extend(root.map(|root| (root, false)));\n        while let Some((node, has_next)) = stack.pop() {\n            let node = node.borrow();\n            list.push((node.val, !node.children.is_empty(), has_next));\n            let mut has_next = false;\n            for child in node.children.iter().rev() {\n                stack.push((Rc::clone(child), has_next));\n                has_next = true;\n            }\n        }\n\n        // Gotovi delovi koje još niko nije uzeo.\n        let mut done = Vec::with_capacity(64);\n        for (val, has_child, has_next) in list.into_iter().rev() {\n            // Deca su u popisu odmah iza čvora, pa su na vrhu steka, a\n            // brat je ispod njih.\n            let left = if has_child { done.pop() } else { None };\n            let right = if has_next { done.pop() } else { None };\n            done.push(Rc::new(RefCell::new(TreeNode { val, left, right })));\n        }\n        done.pop()\n    }\n\n    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {\n        let mut list = Vec::with_capacity(64);\n        let mut stack = Vec::with_capacity(64);\n        stack.extend(root);\n        while let Some(node) = stack.pop() {\n            let node = node.borrow();\n            list.push((node.val, node.left.is_some(), node.right.is_some()));\n            // Levo ide poslednje, da bi izašlo prvo.\n            stack.extend(node.right.clone());\n            stack.extend(node.left.clone());\n        }\n\n        // Svaki deo je sada spisak braće, od poslednjeg ka prvom.\n        let mut done: Vec<Vec<Rc<RefCell<NaryNode>>>> = Vec::with_capacity(64);\n        for (val, has_child, has_next) in list.into_iter().rev() {\n            let mut children = Vec::new();\n            if has_child {\n                children = done.pop()?;\n                children.reverse();\n            }\n            let node = Rc::new(RefCell::new(NaryNode { val, children }));\n            match done.last_mut() {\n                // Spisak njegove mlađe braće čeka na vrhu.\n                Some(siblings) if has_next => siblings.push(node),\n                _ => {\n                    let mut siblings = Vec::with_capacity(4);\n                    siblings.push(node);\n                    done.push(siblings);\n                }\n            }\n        }\n        done.pop()?.pop()\n    }\n}\n",
  "levels": "use leetcode_types::{NaryNode, TreeNode};\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n        let root = root?;\n        let copy = Rc::new(RefCell::new(TreeNode::new(root.borrow().val)));\n        // Parovi (čvor, kopija): kopija postoji, a njena leva veza još ne.\n        let mut waiting = VecDeque::from([(root, Rc::clone(&copy))]);\n        while let Some((node, twin)) = waiting.pop_front() {\n            let mut next = None;\n            // Lanac braće se veže od poslednjeg ka prvom.\n            for child in node.borrow().children.iter().rev() {\n                let mut made = TreeNode::new(child.borrow().val);\n                made.right = next;\n                let made = Rc::new(RefCell::new(made));\n                waiting.push_back((Rc::clone(child), Rc::clone(&made)));\n                next = Some(made);\n            }\n            twin.borrow_mut().left = next;\n        }\n        Some(copy)\n    }\n\n    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {\n        let root = root?;\n        let copy = Rc::new(RefCell::new(NaryNode::new(root.borrow().val)));\n        let mut waiting = VecDeque::from([(root, Rc::clone(&copy))]);\n        while let Some((node, twin)) = waiting.pop_front() {\n            let mut children = Vec::new();\n            let mut next = node.borrow().left.clone();\n            while let Some(child) = next {\n                let made = Rc::new(RefCell::new(NaryNode::new(child.borrow().val)));\n                children.push(Rc::clone(&made));\n                next = child.borrow().right.clone();\n                waiting.push_back((child, made));\n            }\n            twin.borrow_mut().children = children;\n        }\n        Some(copy)\n    }\n}\n",
  "recursive": "use leetcode_types::{NaryNode, TreeNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {\n        fn binary(node: &Rc<RefCell<NaryNode>>) -> TreeNode {\n            let node = node.borrow();\n            let mut out = TreeNode::new(node.val);\n            // Od poslednjeg deteta: kad nastane čvor, njegov sledeći brat\n            // je već gotov i stoji u `out.left`.\n            for child in node.children.iter().rev() {\n                let mut child = binary(child);\n                child.right = out.left.take();\n                out.left = Some(Rc::new(RefCell::new(child)));\n            }\n            out\n        }\n\n        root.map(|root| Rc::new(RefCell::new(binary(&root))))\n    }\n\n    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {\n        fn nary(node: &TreeNode) -> NaryNode {\n            let mut out = NaryNode::new(node.val);\n            // Prvo dete je levo, a svako sledeće je desno od prethodnog.\n            let mut next = node.left.clone();\n            while let Some(child) = next {\n                let child = child.borrow();\n                out.children.push(Rc::new(RefCell::new(nary(&child))));\n                next = child.right.clone();\n            }\n            out\n        }\n\n        root.map(|root| Rc::new(RefCell::new(nary(&root.borrow()))))\n    }\n}\n"
 },
 "bench": {
  "both": [
   {
    "n": 10,
    "recursive": 1181.7,
    "levels": 1613.1,
    "from_the_end": 1692.3,
    "balanced": 1323.3
   },
   {
    "n": 100,
    "recursive": 13057,
    "levels": 16939.7,
    "from_the_end": 14155,
    "balanced": 13598.6
   },
   {
    "n": 1000,
    "recursive": 147954.7,
    "levels": 136258.7,
    "from_the_end": 136769.5,
    "balanced": 140450.2
   },
   {
    "n": 10000,
    "recursive": 1347823.7,
    "levels": 1699032.5,
    "from_the_end": 1391065,
    "balanced": 1527580.8
   }
  ],
  "encode": [
   {
    "n": 10,
    "recursive": 555.2,
    "levels": 694.8,
    "from_the_end": 675.3,
    "balanced": 771.1
   },
   {
    "n": 100,
    "recursive": 6838,
    "levels": 6123.5,
    "from_the_end": 7574.9,
    "balanced": 9476.6
   },
   {
    "n": 1000,
    "recursive": 69725.2,
    "levels": 62037.9,
    "from_the_end": 75109.8,
    "balanced": 101420.4
   },
   {
    "n": 10000,
    "recursive": 715097.4,
    "levels": 793741.9,
    "from_the_end": 726928.2,
    "balanced": 1082451.5
   }
  ],
  "decode": [
   {
    "n": 10,
    "recursive": 831.7,
    "levels": 1091.3,
    "from_the_end": 933.8,
    "balanced": 748.4
   },
   {
    "n": 100,
    "recursive": 7414.3,
    "levels": 10163.9,
    "from_the_end": 7949.8,
    "balanced": 7778.5
   },
   {
    "n": 1000,
    "recursive": 83421.8,
    "levels": 81167.9,
    "from_the_end": 76171.7,
    "balanced": 75641.5
   },
   {
    "n": 10000,
    "recursive": 714141,
    "levels": 927167.2,
    "from_the_end": 756797.9,
    "balanced": 798194.1
   }
  ],
  "deep": [
   {
    "n": 10,
    "recursive": 1744.3,
    "levels": 1822.7,
    "from_the_end": 1634.4,
    "balanced": 1227.3
   },
   {
    "n": 100,
    "recursive": 20395,
    "levels": 18721,
    "from_the_end": 13249.3,
    "balanced": 13550.6
   },
   {
    "n": 1000,
    "recursive": 215176.7,
    "levels": 182458.8,
    "from_the_end": 139545.5,
    "balanced": 145177
   },
   {
    "n": 10000,
    "recursive": 1593001.2,
    "levels": 1504516.8,
    "from_the_end": 1299263,
    "balanced": 1478059.7
   }
  ],
  "wide": [
   {
    "n": 10,
    "recursive": 1409.3,
    "levels": 2103,
    "from_the_end": 1756.2,
    "balanced": 1883.6
   },
   {
    "n": 100,
    "recursive": 13362,
    "levels": 16466.2,
    "from_the_end": 10752.7,
    "balanced": 19785.2
   },
   {
    "n": 1000,
    "recursive": 103839.3,
    "levels": 139255.1,
    "from_the_end": 114600.1,
    "balanced": 151719.5
   },
   {
    "n": 10000,
    "recursive": 1003523.3,
    "levels": 1224234.3,
    "from_the_end": 1151358.3,
    "balanced": 1414158.3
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
     "N-ary tree",
     "stablo-sa-vise-dece.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "N-ary tree",
     "stablo-sa-vise-dece.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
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
     "rev",
     "rev.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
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
