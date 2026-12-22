// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "guard_node": "use leetcode_types::ListNode;\n\npub fn remove_elements(\n    // Lista je naša: čvorovi se skidaju sa nje jedan po jedan.\n    mut head: Option<Box<ListNode>>,\n    val: i32,\n) -> Option<Box<ListNode>> {\n    // Lažni čvor. Zbog njega rezultat uvek ima poslednji čvor, i dok je\n    // prazan. Broj u njemu se nikad ne čita.\n    let mut guard = ListNode::new(0);\n    let mut last = &mut guard;\n\n    while let Some(mut node) = head {\n        // Skini čvor: ono iza njega je novi početak neobrađenog dela.\n        head = node.next.take();\n\n        if node.val != val {\n            // Ostaje: staje iza poslednjeg, i sam postaje poslednji.\n            last = last.next.insert(node);\n        }\n        // Višak se oslobodi ovde, na kraju kruga.\n    }\n\n    // Sam čuvar nije deo rezultata.\n    guard.next\n}\n",
  "in_place": "use leetcode_types::ListNode;\n\npub fn remove_elements(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    val: i32,\n) -> Option<Box<ListNode>> {\n    // Mesto u kom stoji prvi neproveren čvor: prvo sam head, a posle toga\n    // polje next poslednjeg čvora koji ostaje.\n    let mut slot = &mut head;\n\n    loop {\n        // Dok je na tom mestu višak, izvadi ga i dovedi sledeći. Mesto se\n        // pri tom ne pomera, jer i sledeći može da bude višak.\n        while let Some(extra) = slot.take_if(|node| node.val == val) {\n            *slot = extra.next;\n        }\n\n        // Ovde je čvor koji ostaje, ili kraj liste.\n        let Some(node) = slot else { break };\n        slot = &mut node.next;\n    }\n\n    head\n}\n",
  "rebuild": "use leetcode_types::ListNode;\n\npub fn remove_elements(\n    // Iz ulazne liste se samo čitaju vrednosti.\n    head: Option<Box<ListNode>>,\n    val: i32,\n) -> Option<Box<ListNode>> {\n    // Sa strane se prepisuje samo ono što ostaje.\n    let mut kept = Vec::new();\n    let mut current = head.as_deref();\n    while let Some(node) = current {\n        if node.val != val {\n            kept.push(node.val);\n        }\n        current = node.next.as_deref();\n    }\n\n    // Nova lista nastaje od kraja: ostatak iza čvora je tada već gotov, pa\n    // mu se samo preda.\n    let mut result = None;\n    for val in kept.into_iter().rev() {\n        result = Some(Box::new(ListNode { val, next: result }));\n    }\n    result\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn remove_elements(\n    // Lista je naša: čvorovi idu u pozive i vraćaju se iz njih.\n    head: Option<Box<ListNode>>,\n    val: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn clean(list: List, val: i32) -> List {\n        // Prazna lista je već sređena.\n        let mut node = list?;\n\n        // Posle ovog reda iza čvora nema nijednog viška.\n        node.next = clean(node.next.take(), val);\n\n        if node.val == val {\n            // Višak: pozivalac dobija samo ono iza njega.\n            node.next\n        } else {\n            // Ostaje, zajedno sa sređenim ostatkom.\n            Some(node)\n        }\n    }\n\n    clean(head, val)\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "rebuild": 408.6,
    "recursive": 74.7,
    "guard_node": 55.2,
    "in_place": 30.8
   },
   {
    "n": 30,
    "rebuild": 1181.4,
    "recursive": 348.2,
    "guard_node": 166.3,
    "in_place": 115.6
   },
   {
    "n": 100,
    "rebuild": 3889.6,
    "recursive": 1443.6,
    "guard_node": 534.2,
    "in_place": 347
   },
   {
    "n": 300,
    "rebuild": 11866.2,
    "recursive": 4593.9,
    "guard_node": 1497.9,
    "in_place": 999.7
   },
   {
    "n": 1000,
    "rebuild": 39095.2,
    "recursive": 17396.7,
    "guard_node": 4747.1,
    "in_place": 3148.9
   },
   {
    "n": 3000,
    "rebuild": 124653.6,
    "recursive": 55586.7,
    "guard_node": 14391.7,
    "in_place": 9260.8
   },
   {
    "n": 10000,
    "rebuild": 546155.4,
    "recursive": 195097,
    "guard_node": 47685.6,
    "in_place": 31129.3
   }
  ],
  "half": [
   {
    "n": 10,
    "rebuild": 326.8,
    "recursive": 183.2,
    "guard_node": 158,
    "in_place": 148.4
   },
   {
    "n": 30,
    "rebuild": 1113.3,
    "recursive": 642.3,
    "guard_node": 440.4,
    "in_place": 426.7
   },
   {
    "n": 100,
    "rebuild": 3622.2,
    "recursive": 2480.9,
    "guard_node": 1441,
    "in_place": 1333.4
   },
   {
    "n": 300,
    "rebuild": 10555.1,
    "recursive": 7649.3,
    "guard_node": 4145.6,
    "in_place": 3941
   },
   {
    "n": 1000,
    "rebuild": 36566.9,
    "recursive": 27001.5,
    "guard_node": 13795.6,
    "in_place": 12903.9
   },
   {
    "n": 3000,
    "rebuild": 108781.1,
    "recursive": 85531.5,
    "guard_node": 40995.9,
    "in_place": 39168.7
   },
   {
    "n": 10000,
    "rebuild": 404783.7,
    "recursive": 291184.3,
    "guard_node": 140594.6,
    "in_place": 129932.8
   }
  ],
  "all": [
   {
    "n": 10,
    "rebuild": 165.8,
    "recursive": 182,
    "guard_node": 159,
    "in_place": 156.2
   },
   {
    "n": 30,
    "rebuild": 635.2,
    "recursive": 716.7,
    "guard_node": 457.5,
    "in_place": 446.8
   },
   {
    "n": 100,
    "rebuild": 2478.6,
    "recursive": 2670.5,
    "guard_node": 1513,
    "in_place": 1497.7
   },
   {
    "n": 300,
    "rebuild": 7557.5,
    "recursive": 8506.9,
    "guard_node": 4401.4,
    "in_place": 4392.2
   },
   {
    "n": 1000,
    "rebuild": 25546.7,
    "recursive": 29311.4,
    "guard_node": 14755,
    "in_place": 14515.9
   },
   {
    "n": 3000,
    "rebuild": 77839.9,
    "recursive": 94157.6,
    "guard_node": 43686,
    "in_place": 45439.9
   },
   {
    "n": 10000,
    "rebuild": 266785.3,
    "recursive": 325610,
    "guard_node": 143934.6,
    "in_place": 149012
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
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
    [
     "Auxiliary array",
     "pomocni-niz.html"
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
     "let else",
     "let-else.html"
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
     "Option::insert",
     "option-insert.html"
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
