// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "use leetcode_types::ListNode;\n\npub fn swap_pairs(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Mesto u kom stoji prvi čvor para: prvo head, a posle toga polje\n    // next poslednjeg sređenog čvora.\n    let mut slot = &mut head;\n\n    // Izvadi prvi čvor para. Mesto je dotle prazno.\n    while let Some(mut first) = slot.take() {\n        let Some(mut second) = first.next.take() else {\n            // Nema para: vrati čvor tamo gde je bio, i to je kraj.\n            *slot = Some(first);\n            break;\n        };\n\n        // Prvi preuzima ostatak liste, a drugi dobija prvog iza sebe.\n        first.next = second.next.take();\n        second.next = Some(first);\n\n        // Par se vraća na svoje mesto, okrenut.\n        let second = slot.insert(second);\n\n        // Sledeći par stoji iza čvora koji je sada drugi po redu.\n        slot = &mut second.next.as_mut().unwrap().next;\n    }\n\n    head\n}\n",
  "node_vector": "use leetcode_types::ListNode;\n\npub fn swap_pairs(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(node);\n    }\n\n    // Niz se deli na komade od tačno dva čvora. Ako je broj čvorova\n    // neparan, poslednji ne ulazi ni u jedan komad i ostaje gde jeste.\n    for pair in nodes.chunks_exact_mut(2) {\n        pair.swap(0, 1);\n    }\n\n    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn swap_pairs(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn go(list: List) -> List {\n        // Prazna lista: nema šta da se menja.\n        let mut first = list?;\n\n        // Jedan jedini čvor nema para, pa ostaje kako jeste.\n        let Some(mut second) = first.next.take() else {\n            return Some(first);\n        };\n\n        // Prvi ide iza para, pa na njega dolazi sređen ostatak.\n        first.next = go(second.next.take());\n\n        // Drugi dolazi napred, a iza njega je onaj koji je bio prvi.\n        second.next = Some(first);\n        Some(second)\n    }\n\n    go(head)\n}\n"
 },
 "bench": {
  "in_order": [
   {
    "n": 10,
    "node_vector": 152.6,
    "recursive": 54.2,
    "in_place": 52.3
   },
   {
    "n": 30,
    "node_vector": 274.9,
    "recursive": 157.8,
    "in_place": 140.1
   },
   {
    "n": 100,
    "node_vector": 732.2,
    "recursive": 754.9,
    "in_place": 457.8
   },
   {
    "n": 300,
    "node_vector": 2040.8,
    "recursive": 2634.1,
    "in_place": 1559.7
   },
   {
    "n": 1000,
    "node_vector": 6380.9,
    "recursive": 9089.1,
    "in_place": 4890.4
   },
   {
    "n": 3000,
    "node_vector": 19739.8,
    "recursive": 28463.9,
    "in_place": 14459.9
   },
   {
    "n": 10000,
    "node_vector": 64267.5,
    "recursive": 95405.2,
    "in_place": 46219
   }
  ],
  "scattered": [
   {
    "n": 10,
    "node_vector": 238.1,
    "recursive": 53.3,
    "in_place": 52.3
   },
   {
    "n": 30,
    "node_vector": 267,
    "recursive": 153.5,
    "in_place": 135
   },
   {
    "n": 100,
    "node_vector": 705.5,
    "recursive": 793.5,
    "in_place": 462.2
   },
   {
    "n": 300,
    "node_vector": 2355.8,
    "recursive": 2776.8,
    "in_place": 1564.6
   },
   {
    "n": 1000,
    "node_vector": 7839.4,
    "recursive": 10325,
    "in_place": 5325
   },
   {
    "n": 3000,
    "node_vector": 29184.3,
    "recursive": 37311.5,
    "in_place": 19735.6
   },
   {
    "n": 10000,
    "node_vector": 164351.7,
    "recursive": 180199.2,
    "in_place": 104112.2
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
     "chunks",
     "chunks.html"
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
