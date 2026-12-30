// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "last_not_nine": "use leetcode_types::ListNode;\n\npub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    // Nula ispred broja: tako cifra manja od 9 uvek postoji.\n    let mut front = ListNode { val: 0, next: head };\n    let mut keep = &mut front;\n    loop {\n        // Pogled unapred, preko devetki, do prve druge cifre.\n        let mut steps = 1;\n        let mut ahead = keep.next.as_deref();\n        while let Some(node) = ahead.filter(|node| node.val == 9) {\n            ahead = node.next.as_deref();\n            steps += 1;\n        }\n        // Do kraja su same devetke, pa je `keep` ona koja se traži.\n        if ahead.is_none() {\n            break;\n        }\n        // Inače `keep` prelazi na tu cifru.\n        for _ in 0..steps {\n            keep = keep.next.as_deref_mut().unwrap();\n        }\n    }\n\n    keep.val += 1;\n    let mut nines = keep.next.as_deref_mut();\n    while let Some(node) = nines {\n        node.val = 0;\n        nines = node.next.as_deref_mut();\n    }\n\n    // Nula ispred broja ostaje u rezultatu samo ako je porasla.\n    if front.val == 1 {\n        return Some(Box::new(front));\n    }\n    front.next\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    /// Doda jedan broju koji ovde počinje; `true` znači da prenos ostaje.\n    fn add(spot: &mut Option<Box<ListNode>>) -> bool {\n        // Iza poslednje cifre: jedinica koju dodajemo ulazi kao prenos.\n        let Some(node) = spot else { return true };\n        if !add(&mut node.next) {\n            return false;\n        }\n        // Prenos je stigao do ove cifre.\n        if node.val == 9 {\n            node.val = 0;\n            return true;\n        }\n        node.val += 1;\n        false\n    }\n\n    let mut head = head;\n    if add(&mut head) {\n        // Prenos je izašao i iz prve cifre: 99 + 1 = 100.\n        head = Some(Box::new(ListNode { val: 1, next: head }));\n    }\n    head\n}\n",
  "reverse_twice": "use leetcode_types::ListNode;\n\npub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    fn reverse(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        let mut rest = head;\n        let mut reversed = None;\n        while let Some(mut node) = rest {\n            rest = node.next.take();\n            node.next = reversed;\n            reversed = Some(node);\n        }\n        reversed\n    }\n\n    // Sada je prva cifra jedinica, pa prenos ide u smeru strelica.\n    let mut digits = reverse(head);\n    let mut spot = &mut digits;\n    while spot.as_ref().is_some_and(|node| node.val == 9) {\n        let node = spot.as_mut().unwrap();\n        // Devetka postaje nula, a jedinica ide na sledeću cifru.\n        node.val = 0;\n        spot = &mut node.next;\n    }\n    // Manja cifra upije prenos. Ako cifara više nema, bile su same devetke,\n    // pa se na kraj doda nula, i ona postane jedinica.\n    spot.get_or_insert_with(|| Box::new(ListNode::new(0))).val += 1;\n    reverse(digits)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "reverse_twice": 37.4,
    "recursive": 35.5,
    "last_not_nine": 36.1
   },
   {
    "n": 30,
    "reverse_twice": 115.2,
    "recursive": 119.7,
    "last_not_nine": 115.4
   },
   {
    "n": 100,
    "reverse_twice": 412.9,
    "recursive": 408.6,
    "last_not_nine": 349
   },
   {
    "n": 1000,
    "reverse_twice": 4065.9,
    "recursive": 3924.1,
    "last_not_nine": 3357.1
   }
  ],
  "scattered": [
   {
    "n": 10,
    "reverse_twice": 49,
    "recursive": 38,
    "last_not_nine": 53.6
   },
   {
    "n": 30,
    "reverse_twice": 148.5,
    "recursive": 153.9,
    "last_not_nine": 147.6
   },
   {
    "n": 100,
    "reverse_twice": 573.5,
    "recursive": 596.9,
    "last_not_nine": 497
   },
   {
    "n": 1000,
    "reverse_twice": 6049,
    "recursive": 6308.4,
    "last_not_nine": 5192.7
   }
  ],
  "nines": [
   {
    "n": 10,
    "reverse_twice": 77,
    "recursive": 67.9,
    "last_not_nine": 51.9
   },
   {
    "n": 30,
    "reverse_twice": 207.6,
    "recursive": 171.4,
    "last_not_nine": 156.7
   },
   {
    "n": 100,
    "reverse_twice": 656.8,
    "recursive": 464.1,
    "last_not_nine": 536.1
   },
   {
    "n": 1000,
    "reverse_twice": 6226.7,
    "recursive": 4375.8,
    "last_not_nine": 4985.9
   }
  ],
  "stopped": [
   {
    "n": 10,
    "reverse_twice": 38.7,
    "recursive": 32,
    "last_not_nine": 26.9
   },
   {
    "n": 30,
    "reverse_twice": 115.6,
    "recursive": 116,
    "last_not_nine": 85.3
   },
   {
    "n": 100,
    "reverse_twice": 406.1,
    "recursive": 409.8,
    "last_not_nine": 354.9
   },
   {
    "n": 1000,
    "reverse_twice": 4146.2,
    "recursive": 3924.7,
    "last_not_nine": 3682.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "Math",
     "matematika.html"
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
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Dummy head node",
     "cuvar-na-pocetku-liste.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Reversing a linked list",
     "obrtanje-povezane-liste.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Linked list",
     "povezana-lista.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_deref_mut",
     "as-deref-mut.html"
    ],
    [
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "get_or_insert_with",
     "get-or-insert-with.html"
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
     "&mut Option",
     "mut-option.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
