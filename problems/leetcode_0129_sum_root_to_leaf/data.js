// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_leaves": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Za brojeve koje čitaju putevi od `node` do svakog lista ispod:\n    /// (zbir tih brojeva, zbir 10^k, gde je k broj cifara ispod `node`).\n    /// Drugi broj kaže koliko vredi cifra dodata ispred svih njih.\n    fn below(node: &Rc<RefCell<TreeNode>>) -> (i64, i64) {\n        let node = node.borrow();\n        let mut sum = 0;\n        let mut weight = 0;\n        for child in [&node.left, &node.right].into_iter().flatten() {\n            let (child_sum, child_weight) = below(child);\n            sum += child_sum;\n            // Ispod ovog čvora je jedna cifra više nego ispod deteta.\n            weight += child_weight * 10;\n        }\n        if weight == 0 {\n            // List: njegov broj je samo njegova cifra, na mestu jedinica.\n            weight = 1;\n        }\n        // Cifra čvora stoji ispred svakog broja ispod, na mestu weight.\n        (sum + i64::from(node.val) * weight, weight)\n    }\n\n    // Zadatak tvrdi da odgovor staje u i32; težine ne moraju, pa idu u i64.\n    root.as_ref().map_or(0, |root| below(root).0 as i32)\n}\n",
  "morris": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    let mut current = root;\n    // Broj od korena do mesta odakle se došlo u tekući čvor.\n    let mut number = 0;\n    let mut total = 0;\n\n    while let Some(node) = current {\n        let val = node.borrow().val;\n        let right = node.borrow().right.clone();\n        let left = node.borrow().left.clone();\n        let Some(left) = left else {\n            number = number * 10 + val;\n            // Bez obe veze je samo poslednji čvor obilaska. Ostali listovi\n            // ovde imaju nit, pa se broje na njenom drugom kraju.\n            if right.is_none() {\n                total += number;\n            }\n            current = right;\n            continue;\n        };\n\n        // Najdesniji čvor levog podstabla, i koliko je cifara od left do\n        // njega: toliko mesta treba skinuti pri povratku.\n        let mut last = left.clone();\n        let mut shift = 10;\n        loop {\n            let next = last.borrow().right.clone();\n            match next {\n                // Obična veza udesno. ptr_eq poredi adrese, ne vrednosti.\n                Some(next) if !Rc::ptr_eq(&next, &node) => {\n                    shift *= 10;\n                    last = next;\n                }\n                // Nit postoji, dakle došlo se iz čvora last, i number je\n                // ceo broj do njega. Sada se vidi i da li je on list.\n                Some(_) => {\n                    if last.borrow().left.is_none() {\n                        total += number;\n                    }\n                    last.borrow_mut().right = None;\n                    // Skini cifre ispod čvora node, pa nastavi desno.\n                    number /= shift;\n                    current = right;\n                    break;\n                }\n                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.\n                None => {\n                    last.borrow_mut().right = Some(node.clone());\n                    number = number * 10 + val;\n                    current = Some(left);\n                    break;\n                }\n            }\n        }\n    }\n    total\n}\n",
  "number_stack": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    // Par: čvor, i broj sastavljen od cifara iznad njega.\n    let mut stack = Vec::new();\n    stack.extend(root.map(|root| (root, 0)));\n    let mut total = 0;\n\n    while let Some((node, above)) = stack.pop() {\n        let node = node.borrow();\n        let number = above * 10 + node.val;\n        if node.left.is_none() && node.right.is_none() {\n            // List: broj je gotov i ulazi u zbir.\n            total += number;\n        }\n        // Levo dete ide poslednje, da bi bilo na vrhu.\n        for child in [&node.right, &node.left].into_iter().flatten() {\n            // Svako dete dobija svoju kopiju broja, pa ništa ne mora da se\n            // briše kad se pređe u drugu granu.\n            stack.push((child.clone(), number));\n        }\n    }\n    total\n}\n",
  "recursive": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {\n    /// Zbir brojeva svih listova ispod `node`, ako su preci već napisali\n    /// cifre koje čine broj `above`.\n    fn sum(node: &Rc<RefCell<TreeNode>>, above: i32) -> i32 {\n        let node = node.borrow();\n        // Nova cifra ide na kraj: sve dosadašnje se pomere za jedno mesto.\n        let number = above * 10 + node.val;\n        if node.left.is_none() && node.right.is_none() {\n            // Broj je gotov tek na listu.\n            return number;\n        }\n        // Prazno mesto ne daje nijedan broj, pa doprinosi nulom.\n        let left = node.left.as_ref().map_or(0, |next| sum(next, number));\n        left + node.right.as_ref().map_or(0, |next| sum(next, number))\n    }\n\n    root.as_ref().map_or(0, |root| sum(root, 0))\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "from_leaves": 123.1,
    "number_stack": 174.2,
    "morris": 291.5,
    "recursive": 116.9
   },
   {
    "n": 100,
    "from_leaves": 1183.2,
    "number_stack": 1495.3,
    "morris": 3214.5,
    "recursive": 1171.9
   },
   {
    "n": 1000,
    "from_leaves": 7839.9,
    "number_stack": 10192.2,
    "morris": 25801.5,
    "recursive": 7403.2
   }
  ],
  "full": [
   {
    "n": 10,
    "from_leaves": 65.3,
    "number_stack": 122.8,
    "morris": 230.1,
    "recursive": 58.4
   },
   {
    "n": 100,
    "from_leaves": 750.6,
    "number_stack": 1129.6,
    "morris": 2486.8,
    "recursive": 715.6
   },
   {
    "n": 1000,
    "from_leaves": 9018,
    "number_stack": 9344.2,
    "morris": 26937,
    "recursive": 7072.9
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Morris traversal",
     "morisov-obilazak.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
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
     "Stack",
     "stek.html"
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
     "extend",
     "extend.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
