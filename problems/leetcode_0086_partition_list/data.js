// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "node_vectors": "use leetcode_types::ListNode;\n\npub fn partition(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n    x: i32,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(node);\n    }\n\n    // Levo idu čvorovi za koje uslov važi, desno ostali. U oba niza\n    // ostaje redosled iz ulaza.\n    let (mut result, large) = nodes\n        .into_iter()\n        .partition::<Vec<_>, _>(|node| node.val < x);\n    result.extend(large);\n\n    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.\n    while let Some(mut node) = result.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n\n    head\n}\n",
  "pull_out_large": "use leetcode_types::ListNode;\n\npub fn partition(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    x: i32,\n) -> Option<Box<ListNode>> {\n    // Izvađeni čvorovi i prazno mesto na njihovom kraju.\n    let mut large = None;\n    let mut large_end = &mut large;\n\n    // Mesto u kom stoji čvor koji se gleda.\n    let mut slot = &mut head;\n\n    while let Some(node) = slot.as_mut() {\n        if node.val < x {\n            // Mali čvor ostaje, i nijedna veza se ne menja.\n            slot = &mut slot.as_mut().unwrap().next;\n        } else {\n            // Na mesto velikog dolazi ostatak liste, a čvor ide na kraj\n            // izvađenih.\n            let rest = node.next.take();\n            let node = std::mem::replace(slot, rest).unwrap();\n            large_end = &mut large_end.insert(node).next;\n        }\n    }\n\n    // Stigli smo do kraja malih: tu se vraćaju veliki.\n    *slot = large;\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn partition(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n    x: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Vraća listu malih čvorova, a velike ostavlja u large.\n    fn go(list: List, x: i32, large: &mut List) -> List {\n        // Iza kraja ulaza nema malih čvorova, a velikih još nema.\n        let mut node = list?;\n\n        // Posle ovoga je ostatak već podeljen u dve liste.\n        let small = go(node.next.take(), x, large);\n\n        if node.val < x {\n            // Čvor je stajao ispred svih iz ostatka, pa ide na početak.\n            node.next = small;\n            Some(node)\n        } else {\n            // Isto važi i za drugu listu.\n            node.next = large.take();\n            *large = Some(node);\n            small\n        }\n    }\n\n    let mut large = None;\n    let mut result = go(head, x, &mut large);\n\n    // Dođi do kraja malih i tu zakači velike.\n    let mut end = &mut result;\n    while let Some(node) = end {\n        end = &mut node.next;\n    }\n    *end = large;\n    result\n}\n",
  "two_lists": "use leetcode_types::ListNode;\n\npub fn partition(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n    x: i32,\n) -> Option<Box<ListNode>> {\n    let (mut small, mut large) = (None, None);\n\n    // Za svaku listu se pamti prazno mesto na njenom kraju.\n    let mut small_end = &mut small;\n    let mut large_end = &mut large;\n\n    while let Some(mut node) = head {\n        // Odvoji prvi čvor od ostatka.\n        head = node.next.take();\n\n        // Upiši ga na kraj njegove liste i pređi na novo prazno mesto.\n        if node.val < x {\n            small_end = &mut small_end.insert(node).next;\n        } else {\n            large_end = &mut large_end.insert(node).next;\n        }\n    }\n\n    // Na kraj malih dolazi cela lista velikih.\n    *small_end = large;\n    small\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "node_vectors": 115.2,
    "recursive": 46.9,
    "two_lists": 32.3,
    "pull_out_large": 28.3
   },
   {
    "n": 10,
    "node_vectors": 417.5,
    "recursive": 122.1,
    "two_lists": 81.5,
    "pull_out_large": 76
   },
   {
    "n": 30,
    "node_vectors": 818.6,
    "recursive": 447.2,
    "two_lists": 211.8,
    "pull_out_large": 193.4
   },
   {
    "n": 100,
    "node_vectors": 1815.7,
    "recursive": 1628,
    "two_lists": 647.6,
    "pull_out_large": 601.5
   },
   {
    "n": 200,
    "node_vectors": 3076.8,
    "recursive": 3321,
    "two_lists": 1268.2,
    "pull_out_large": 1173.5
   },
   {
    "n": 1000,
    "node_vectors": 12706.1,
    "recursive": 21201.2,
    "two_lists": 6235.8,
    "pull_out_large": 5740.2
   },
   {
    "n": 10000,
    "node_vectors": 175959.5,
    "recursive": 243028.2,
    "two_lists": 61844.7,
    "pull_out_large": 56804.4
   }
  ],
  "small": [
   {
    "n": 3,
    "node_vectors": 83,
    "recursive": 32.1,
    "two_lists": 22.1,
    "pull_out_large": 14
   },
   {
    "n": 10,
    "node_vectors": 265.6,
    "recursive": 77,
    "two_lists": 47,
    "pull_out_large": 24.7
   },
   {
    "n": 30,
    "node_vectors": 426.9,
    "recursive": 317.6,
    "two_lists": 128.3,
    "pull_out_large": 73.9
   },
   {
    "n": 100,
    "node_vectors": 981.7,
    "recursive": 1299.1,
    "two_lists": 387,
    "pull_out_large": 228.6
   },
   {
    "n": 200,
    "node_vectors": 1716.5,
    "recursive": 2685.4,
    "two_lists": 737.7,
    "pull_out_large": 446
   },
   {
    "n": 1000,
    "node_vectors": 8062.1,
    "recursive": 17690.8,
    "two_lists": 3553,
    "pull_out_large": 2099.3
   },
   {
    "n": 10000,
    "node_vectors": 123062.8,
    "recursive": 189941.7,
    "two_lists": 35090.5,
    "pull_out_large": 20689.6
   }
  ],
  "runs": [
   {
    "n": 3,
    "node_vectors": 82,
    "recursive": 32.3,
    "two_lists": 21.3,
    "pull_out_large": 13.9
   },
   {
    "n": 10,
    "node_vectors": 263,
    "recursive": 77.5,
    "two_lists": 47.3,
    "pull_out_large": 24.3
   },
   {
    "n": 30,
    "node_vectors": 518.3,
    "recursive": 327.6,
    "two_lists": 120.4,
    "pull_out_large": 96.2
   },
   {
    "n": 100,
    "node_vectors": 1271.1,
    "recursive": 1372.1,
    "two_lists": 384.1,
    "pull_out_large": 301.4
   },
   {
    "n": 200,
    "node_vectors": 2040.6,
    "recursive": 2819.1,
    "two_lists": 740.8,
    "pull_out_large": 625.5
   },
   {
    "n": 1000,
    "node_vectors": 8588.9,
    "recursive": 16718.7,
    "two_lists": 3550.8,
    "pull_out_large": 3032.3
   },
   {
    "n": 10000,
    "node_vectors": 142643.8,
    "recursive": 193497.5,
    "two_lists": 35525.4,
    "pull_out_large": 30603.8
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Stable partition",
     "stabilna-podela.html"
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
     "extend",
     "extend.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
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
     "partition",
     "partition.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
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
