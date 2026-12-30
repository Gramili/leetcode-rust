// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "rest_stack": "use leetcode_types::Multi;\nuse std::rc::Rc;\n\npub fn flatten(head: Multi) -> Multi {\n    let mut stack: Vec<_> = head.iter().cloned().collect();\n    // Kraj dosad napravljene liste.\n    let mut last: Multi = None;\n\n    while let Some(node) = stack.pop() {\n        {\n            // Podlista ide na stek posle ostatka, pa je iznad njega.\n            let mut open = node.borrow_mut();\n            stack.extend(open.next.take());\n            stack.extend(open.child.take());\n        }\n        // Čvor postaje novi kraj i veže se za dotadašnji, u oba smera.\n        if let Some(before) = last.replace(node.clone()) {\n            node.borrow_mut().prev = Some(Rc::downgrade(&before));\n            before.borrow_mut().next = Some(node);\n        }\n    }\n    head\n}\n",
  "return_tail": "use leetcode_types::{Multi, MultiNode};\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn flatten(head: Multi) -> Multi {\n    type Node = Rc<RefCell<MultiNode>>;\n\n    /// `b` dolazi odmah iza `a`, u oba smera.\n    fn connect(a: &Node, b: &Node) {\n        a.borrow_mut().next = Some(b.clone());\n        b.borrow_mut().prev = Some(Rc::downgrade(a));\n    }\n\n    /// Poravna listu koja počinje sa `node` i vrati njen kraj.\n    fn visit(mut node: Node) -> Node {\n        loop {\n            // Obe veze se iznesu pre nego što se ijedna prepiše.\n            let child = node.borrow_mut().child.take();\n            let next = node.borrow_mut().next.take();\n            if let Some(child) = child {\n                connect(&node, &child);\n                // Ostatak se nastavlja na kraj podliste, a ne na čvor.\n                node = visit(child);\n            }\n            let Some(next) = next else {\n                return node;\n            };\n            connect(&node, &next);\n            node = next;\n        }\n    }\n\n    if let Some(node) = &head {\n        visit(node.clone());\n    }\n    head\n}\n",
  "splice": "use leetcode_types::Multi;\nuse std::rc::Rc;\n\npub fn flatten(head: Multi) -> Multi {\n    let mut current = head.clone();\n\n    while let Some(node) = current {\n        let child = node.borrow_mut().child.take();\n        if let Some(child) = child {\n            // Početak podliste staje odmah iza čvora.\n            child.borrow_mut().prev = Some(Rc::downgrade(&node));\n            let rest = node.borrow_mut().next.replace(child.clone());\n            if let Some(rest) = rest {\n                // Do kraja podliste, samo po njenom nivou.\n                let mut last = child;\n                loop {\n                    let next = last.borrow().next.clone();\n                    match next {\n                        Some(next) => last = next,\n                        None => break,\n                    }\n                }\n                // Ostatak se nastavlja na njen kraj.\n                rest.borrow_mut().prev = Some(Rc::downgrade(&last));\n                last.borrow_mut().next = Some(rest);\n            }\n        }\n        // Sledeći je sada prvi iz podliste, ako je bilo podliste.\n        current = node.borrow().next.clone();\n    }\n    head\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 4,
    "rest_stack": 89,
    "return_tail": 62.8,
    "splice": 38
   },
   {
    "n": 10,
    "rest_stack": 229.1,
    "return_tail": 158.1,
    "splice": 127.1
   },
   {
    "n": 30,
    "rest_stack": 576.4,
    "return_tail": 492.4,
    "splice": 450
   },
   {
    "n": 100,
    "rest_stack": 1768.4,
    "return_tail": 1649.8,
    "splice": 1579.2
   },
   {
    "n": 1000,
    "rest_stack": 16907,
    "return_tail": 16524.5,
    "splice": 16289.7
   }
  ],
  "flat": [
   {
    "n": 4,
    "rest_stack": 72,
    "return_tail": 63.8,
    "splice": 30.1
   },
   {
    "n": 10,
    "rest_stack": 148.5,
    "return_tail": 151.4,
    "splice": 63.7
   },
   {
    "n": 30,
    "rest_stack": 392.1,
    "return_tail": 461,
    "splice": 225.9
   },
   {
    "n": 100,
    "rest_stack": 1228.5,
    "return_tail": 1556.1,
    "splice": 729.9
   },
   {
    "n": 1000,
    "rest_stack": 11945.6,
    "return_tail": 15242.5,
    "splice": 7079.5
   }
  ],
  "deep": [
   {
    "n": 4,
    "rest_stack": 69.1,
    "return_tail": 58.4,
    "splice": 50.2
   },
   {
    "n": 10,
    "rest_stack": 142.6,
    "return_tail": 162.9,
    "splice": 135.1
   },
   {
    "n": 30,
    "rest_stack": 378,
    "return_tail": 534.8,
    "splice": 388.8
   },
   {
    "n": 100,
    "rest_stack": 1213.7,
    "return_tail": 1771.2,
    "splice": 1317.4
   },
   {
    "n": 1000,
    "rest_stack": 12175.9,
    "return_tail": 19960.3,
    "splice": 12807.5
   }
  ],
  "stairs": [
   {
    "n": 4,
    "rest_stack": 113.1,
    "return_tail": 54.7,
    "splice": 44.2
   },
   {
    "n": 10,
    "rest_stack": 236.9,
    "return_tail": 146.4,
    "splice": 122.6
   },
   {
    "n": 30,
    "rest_stack": 569,
    "return_tail": 453,
    "splice": 398.7
   },
   {
    "n": 100,
    "rest_stack": 1553,
    "return_tail": 1648.4,
    "splice": 1364
   },
   {
    "n": 1000,
    "rest_stack": 13241.1,
    "return_tail": 16776.4,
    "splice": 12835.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Doubly linked list",
     "dvostruko-povezana-lista.html"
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
     "Option::replace",
     "option-replace.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "Weak",
     "weak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
