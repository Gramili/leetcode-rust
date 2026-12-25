// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "node_vector": "use leetcode_types::ListNode;\n\npub fn odd_even_list(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(Some(node));\n    }\n\n    // U nizu se broji od nule, pa neparna mesta iz zadatka (1, 3, 5...)\n    // ovde imaju indekse 0, 2, 4..., a parna 1, 3, 5...\n    let odd = (0..nodes.len()).step_by(2);\n    let even = (1..nodes.len()).step_by(2);\n\n    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.\n    for i in odd.chain(even).rev() {\n        let mut node = nodes[i].take()?;\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n",
  "pull_out_even": "use leetcode_types::ListNode;\n\npub fn odd_even_list(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Izvađeni čvorovi i prazno mesto na njihovom kraju.\n    let mut even = None;\n    let mut even_end = &mut even;\n\n    // Mesto u kom stoji sledeći neparni čvor.\n    let mut slot = &mut head;\n\n    while let Some(odd) = slot {\n        // Neparni ostaje gde jeste. Iza njega je parni, ako ga ima.\n        slot = &mut odd.next;\n        if let Some(mut node) = slot.take() {\n            // Na mesto parnog dolazi ostatak, a on ide među izvađene.\n            *slot = node.next.take();\n            even_end = &mut even_end.insert(node).next;\n        }\n    }\n\n    // Stigli smo iza poslednjeg neparnog: tu dolaze parni.\n    *slot = even;\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn odd_even_list(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Vraća čvorove sa neparnih i sa parnih mesta date liste.\n    fn split(list: List) -> (List, List) {\n        let Some(mut node) = list else {\n            return (None, None);\n        };\n        let (odd, even) = split(node.next.take());\n        // Za ceo spisak je svako mesto za jedan veće nego za ostatak, pa\n        // su parna mesta ostatka ovde neparna, i idu iza prvog čvora.\n        node.next = even;\n        (Some(node), odd)\n    }\n\n    let (mut result, even) = split(head);\n\n    // Dođi do kraja neparnih i tu zakači parne.\n    let mut end = &mut result;\n    while let Some(node) = end {\n        end = &mut node.next;\n    }\n    *end = even;\n    result\n}\n",
  "two_lists": "use leetcode_types::ListNode;\n\npub fn odd_even_list(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    let (mut odd, mut even) = (None, None);\n\n    // Za svaku listu se pamti prazno mesto na njenom kraju.\n    let mut odd_end = &mut odd;\n    let mut even_end = &mut even;\n    let mut is_odd = true;\n\n    while let Some(mut node) = head {\n        // Odvoji prvi čvor od ostatka.\n        head = node.next.take();\n\n        // Upiši ga na kraj liste koja je na redu.\n        if is_odd {\n            odd_end = &mut odd_end.insert(node).next;\n        } else {\n            even_end = &mut even_end.insert(node).next;\n        }\n        is_odd = !is_odd;\n    }\n\n    // Na kraj neparnih dolazi cela lista parnih.\n    *odd_end = even;\n    odd\n}\n"
 },
 "bench": {
  "fresh": [
   {
    "n": 3,
    "node_vector": 48.1,
    "recursive": 22.5,
    "pull_out_even": 14.4,
    "two_lists": 14.5
   },
   {
    "n": 10,
    "node_vector": 148.4,
    "recursive": 47.4,
    "pull_out_even": 34.6,
    "two_lists": 29.2
   },
   {
    "n": 30,
    "node_vector": 248,
    "recursive": 155,
    "pull_out_even": 100.5,
    "two_lists": 85.3
   },
   {
    "n": 100,
    "node_vector": 627.3,
    "recursive": 531,
    "pull_out_even": 392.9,
    "two_lists": 275.1
   },
   {
    "n": 1000,
    "node_vector": 6351.3,
    "recursive": 7926,
    "pull_out_even": 3239,
    "two_lists": 2689
   },
   {
    "n": 10000,
    "node_vector": 76391,
    "recursive": 108844.9,
    "pull_out_even": 32172.5,
    "two_lists": 26211.5
   }
  ],
  "scattered": [
   {
    "n": 3,
    "node_vector": 44.2,
    "recursive": 19.9,
    "pull_out_even": 12.5,
    "two_lists": 14.5
   },
   {
    "n": 10,
    "node_vector": 186.1,
    "recursive": 52.3,
    "pull_out_even": 42.9,
    "two_lists": 37.3
   },
   {
    "n": 30,
    "node_vector": 425.5,
    "recursive": 245.7,
    "pull_out_even": 189.2,
    "two_lists": 182.9
   },
   {
    "n": 100,
    "node_vector": 1550,
    "recursive": 1314,
    "pull_out_even": 1071.4,
    "two_lists": 1075.8
   },
   {
    "n": 1000,
    "node_vector": 13743.8,
    "recursive": 15419.3,
    "pull_out_even": 10741.7,
    "two_lists": 10303.8
   },
   {
    "n": 10000,
    "node_vector": 154737.3,
    "recursive": 199130.9,
    "pull_out_even": 114687.4,
    "two_lists": 109620.4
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
     "chain",
     "chain.html"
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
     "step_by",
     "step-by.html"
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
