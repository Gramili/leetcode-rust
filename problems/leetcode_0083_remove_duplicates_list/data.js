// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Čvor koji sigurno ostaje. Prvi uvek ostaje, pa početak liste\n    // nikad ne mora da se menja.\n    let mut current = head.as_mut();\n\n    while let Some(node) = current {\n        let val = node.val;\n\n        // Izvadi sledeći čvor, ali samo ako ponavlja vrednost. Njegov\n        // ostatak dolazi na njegovo mesto, pa se provera ponavlja.\n        while let Some(copy) = node.next.take_if(|next| next.val == val) {\n            node.next = copy.next;\n        }\n\n        // Sada je iza čvora druga vrednost ili kraj liste.\n        current = node.next.as_mut();\n    }\n\n    head\n}\n",
  "rebuild": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Iz ulazne liste se samo čitaju vrednosti.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Prepiši sve vrednosti redom.\n    let mut values = Vec::new();\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        values.push(current.val);\n        node = current.next.as_deref();\n    }\n\n    // Gotova metoda briše element koji je jednak prethodnom. Pošto je niz\n    // sortiran, jednaki su uvek jedan do drugog.\n    values.dedup();\n\n    // Gradi od poslednje vrednosti: ostatak iza čvora je tada već gotov.\n    let mut result = None;\n    for val in values.into_iter().rev() {\n        result = Some(Box::new(ListNode { val, next: result }));\n    }\n    result\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn go(list: List) -> List {\n        // Prazna lista je već sređena.\n        let mut node = list?;\n\n        // Posle ovoga iza čvora nema ponavljanja.\n        let rest = go(node.next.take());\n\n        // Ostatak počinje istom vrednošću? Onda je ovaj čvor višak: vrati\n        // samo ostatak, a čvor se oslobodi na kraju funkcije.\n        if rest.as_ref().is_some_and(|next| next.val == node.val) {\n            return rest;\n        }\n\n        // Inače čvor ostaje, a iza njega dolazi sređen ostatak.\n        node.next = rest;\n        Some(node)\n    }\n\n    go(head)\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 3,
    "rebuild": 93.4,
    "recursive": 37.8,
    "in_place": 32.1
   },
   {
    "n": 10,
    "rebuild": 309.2,
    "recursive": 126.5,
    "in_place": 109.5
   },
   {
    "n": 30,
    "rebuild": 920.7,
    "recursive": 474.8,
    "in_place": 315.7
   },
   {
    "n": 100,
    "rebuild": 3065.1,
    "recursive": 1821.8,
    "in_place": 1043.2
   },
   {
    "n": 300,
    "rebuild": 9036,
    "recursive": 5735.6,
    "in_place": 3091.2
   },
   {
    "n": 1000,
    "rebuild": 30688.8,
    "recursive": 21051.5,
    "in_place": 10372.9
   },
   {
    "n": 10000,
    "rebuild": 391988.6,
    "recursive": 229184.7,
    "in_place": 104633.3
   }
  ],
  "distinct": [
   {
    "n": 3,
    "rebuild": 89.5,
    "recursive": 18.6,
    "in_place": 11.2
   },
   {
    "n": 10,
    "rebuild": 309.9,
    "recursive": 46.8,
    "in_place": 23.3
   },
   {
    "n": 30,
    "rebuild": 950.6,
    "recursive": 155.7,
    "in_place": 85.3
   },
   {
    "n": 100,
    "rebuild": 3240.8,
    "recursive": 522.8,
    "in_place": 266.7
   },
   {
    "n": 300,
    "rebuild": 9966,
    "recursive": 1564.4,
    "in_place": 683.5
   },
   {
    "n": 1000,
    "rebuild": 33513.9,
    "recursive": 6862,
    "in_place": 2274.4
   },
   {
    "n": 10000,
    "rebuild": 398274,
    "recursive": 91402.3,
    "in_place": 22425.3
   }
  ],
  "long": [
   {
    "n": 3,
    "rebuild": 76.8,
    "recursive": 40.2,
    "in_place": 34.3
   },
   {
    "n": 10,
    "rebuild": 247.5,
    "recursive": 134,
    "in_place": 107.1
   },
   {
    "n": 30,
    "rebuild": 685.9,
    "recursive": 518.1,
    "in_place": 341.1
   },
   {
    "n": 100,
    "rebuild": 2252.5,
    "recursive": 1985.9,
    "in_place": 1095.8
   },
   {
    "n": 300,
    "rebuild": 8030.8,
    "recursive": 6246.8,
    "in_place": 3254.3
   },
   {
    "n": 1000,
    "rebuild": 29779.9,
    "recursive": 22648.2,
    "in_place": 10753.6
   },
   {
    "n": 10000,
    "rebuild": 287769.4,
    "recursive": 244134,
    "in_place": 107004.2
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
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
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
     "dedup",
     "dedup.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
     "rev",
     "rev.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "take_if",
     "take-if.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
