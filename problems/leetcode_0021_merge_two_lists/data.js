// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "node_by_node": "use leetcode_types::ListNode;\n\npub fn merge_two_lists(\n    // Iz obe liste se skidaju čvorovi, pa moraju da budu promenljive.\n    mut list1: Option<Box<ListNode>>,\n    mut list2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // tail je uvek prazno mesto na kraju rezultata.\n    let mut head = None;\n    let mut tail = &mut head;\n\n    while let (Some(a), Some(b)) = (&list1, &list2) {\n        // Iz koje liste se uzima? Kod jednakih vrednosti iz prve.\n        let from = if a.val <= b.val {\n            &mut list1\n        } else {\n            &mut list2\n        };\n\n        // Skini prvi čvor, a u listi ostavi njen ostatak.\n        let mut node = from.take().unwrap();\n        *from = node.next.take();\n\n        // Stavi ga na kraj rezultata. Novo prazno mesto je iza njega.\n        tail = &mut tail.insert(node).next;\n    }\n\n    // Jedna lista je prazna. Druga je već uređena i cela je veća od svega\n    // u rezultatu, pa se nadoveže jednim upisom.\n    *tail = list1.or(list2);\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn merge_two_lists(\n    // Liste idu u rekurziju i vraćaju se iz nje spojene.\n    list1: Option<Box<ListNode>>,\n    list2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn merge(list1: List, list2: List) -> List {\n        match (list1, list2) {\n            // Ako je jedna lista prazna, odgovor je druga, cela. Kad su\n            // obe prazne, vraća se None.\n            (None, rest) | (rest, None) => rest,\n\n            (Some(mut a), Some(mut b)) => {\n                if a.val <= b.val {\n                    // Čvor a je najmanji od svih. Iza njega dolazi sve\n                    // ostalo, spojeno: njegov ostatak i cela druga lista.\n                    a.next = merge(a.next.take(), Some(b));\n                    Some(a)\n                } else {\n                    // Isto, samo je najmanji čvor u drugoj listi.\n                    b.next = merge(Some(a), b.next.take());\n                    Some(b)\n                }\n            }\n        }\n    }\n\n    merge(list1, list2)\n}\n",
  "sort_nodes": "use leetcode_types::ListNode;\n\npub fn merge_two_lists(\n    // Obe liste su naše: smeju da se rastave na čvorove.\n    list1: Option<Box<ListNode>>,\n    list2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Otkači sve čvorove, prvo iz jedne, pa iz druge liste. U niz idu sami\n    // čvorovi, pa se nijedan ne kopira.\n    let mut nodes = Vec::new();\n    for mut list in [list1, list2] {\n        while let Some(mut node) = list {\n            list = node.next.take();\n            nodes.push(node);\n        }\n    }\n\n    // To što su obe liste već bile uređene ovde niko ne pominje.\n    nodes.sort_by_key(|node| node.val);\n\n    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.\n    let mut head = None;\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n",
  "swap_tails": "use leetcode_types::ListNode;\n\npub fn merge_two_lists(\n    // Rezultat se gradi u prvoj listi, bez nove.\n    mut list1: Option<Box<ListNode>>,\n    // Druga uvek čuva ostatak koji još nije na redu.\n    mut list2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // slot je mesto do kog je rezultat gotov. U njemu stoji ostatak liste\n    // po kojoj se trenutno ide.\n    let mut slot = &mut list1;\n\n    while let Some(other) = &list2 {\n        // Dok su čvorovi ispod slota dovoljno mali, već stoje gde treba.\n        // Preko njih se samo pređe, bez ijednog upisa.\n        while slot.as_ref().is_some_and(|node| node.val <= other.val) {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n\n        // Sada je manji početak u drugoj listi, ili je ova potrošena.\n        // Ostaci menjaju mesta, pa se nastavlja po onom drugom.\n        std::mem::swap(slot, &mut list2);\n    }\n\n    // Druga je prazna, pa je sve što postoji u rezultatu.\n    list1\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "sort_nodes": 177.1,
    "recursive": 48.1,
    "node_by_node": 61.4,
    "swap_tails": 46.3
   },
   {
    "n": 30,
    "sort_nodes": 399.2,
    "recursive": 190.3,
    "node_by_node": 186.8,
    "swap_tails": 186.8
   },
   {
    "n": 100,
    "sort_nodes": 1164.1,
    "recursive": 915.8,
    "node_by_node": 673.5,
    "swap_tails": 617.3
   },
   {
    "n": 300,
    "sort_nodes": 3232,
    "recursive": 3210.6,
    "node_by_node": 2319.1,
    "swap_tails": 2007.3
   },
   {
    "n": 1000,
    "sort_nodes": 12524.1,
    "recursive": 11240.4,
    "node_by_node": 8237.4,
    "swap_tails": 6162.4
   },
   {
    "n": 3000,
    "sort_nodes": 48105.8,
    "recursive": 42894,
    "node_by_node": 33614.2,
    "swap_tails": 24850.1
   },
   {
    "n": 10000,
    "sort_nodes": 271757.9,
    "recursive": 167474.2,
    "node_by_node": 132158.7,
    "swap_tails": 94892.6
   }
  ],
  "blocks": [
   {
    "n": 10,
    "sort_nodes": 151.9,
    "recursive": 36.3,
    "node_by_node": 44.8,
    "swap_tails": 25.7
   },
   {
    "n": 30,
    "sort_nodes": 377.2,
    "recursive": 138.9,
    "node_by_node": 138,
    "swap_tails": 64.8
   },
   {
    "n": 100,
    "sort_nodes": 1143.8,
    "recursive": 723.6,
    "node_by_node": 644.8,
    "swap_tails": 382.6
   },
   {
    "n": 300,
    "sort_nodes": 3322,
    "recursive": 2773,
    "node_by_node": 2410.7,
    "swap_tails": 1651
   },
   {
    "n": 1000,
    "sort_nodes": 13064.1,
    "recursive": 10109.3,
    "node_by_node": 8213,
    "swap_tails": 5635.1
   },
   {
    "n": 3000,
    "sort_nodes": 50643.3,
    "recursive": 37113.2,
    "node_by_node": 33895.5,
    "swap_tails": 25618.8
   },
   {
    "n": 10000,
    "sort_nodes": 260766.9,
    "recursive": 137925.2,
    "node_by_node": 127422.4,
    "swap_tails": 99685.3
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
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "match",
     "match.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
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
