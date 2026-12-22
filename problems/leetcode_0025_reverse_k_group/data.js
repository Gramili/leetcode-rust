// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "use leetcode_types::ListNode;\n\npub fn reverse_k_group(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Skida najviše k čvorova i slaže ih obrnuto.\n    /// Vraća grupu, ostatak liste i koliko je čvorova skinuto.\n    fn reverse(mut rest: List, k: i32) -> (List, List, i32) {\n        let mut group = None;\n        for taken in 0..k {\n            // Lista je potrošena pre nego što se grupa napunila.\n            let Some(mut node) = rest else {\n                return (group, None, taken);\n            };\n            // Svaki sledeći staje ispred prethodnih.\n            rest = node.next.take();\n            node.next = group;\n            group = Some(node);\n        }\n        (group, rest, k)\n    }\n\n    // Mesto u kom počinje grupa: prvo head, a posle toga polje next\n    // poslednjeg čvora prethodne grupe.\n    let mut slot = &mut head;\n\n    while slot.is_some() {\n        let (group, rest, taken) = reverse(slot.take(), k);\n\n        // Nepotpuna grupa: još jedno obrtanje je vraća u stari red.\n        if taken < k {\n            *slot = reverse(group, taken).0;\n            break;\n        }\n\n        // Vrati grupu, pređi na njen kraj i tu zakači ostatak liste.\n        *slot = group;\n        for _ in 0..k {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n        *slot = rest;\n    }\n\n    head\n}\n",
  "node_vector": "use leetcode_types::ListNode;\n\npub fn reverse_k_group(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(node);\n    }\n\n    // Komadi imaju tačno po k čvorova. Višak na kraju, ako ga ima, ne ulazi\n    // ni u jedan, a baš to zadatak i traži.\n    for group in nodes.chunks_exact_mut(k as usize) {\n        group.reverse();\n    }\n\n    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn reverse_k_group(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn go(mut list: List, k: i32) -> List {\n        // Pređi k čvorova. Na kraju end pokazuje na mesto iza grupe.\n        let mut end = &mut list;\n        for _ in 0..k {\n            match end {\n                Some(node) => end = &mut node.next,\n                // Grupa nije potpuna, pa ostaje kako jeste.\n                None => return list,\n            }\n        }\n\n        // Preseci listu na tom mestu i prvo sredi sve iza grupe.\n        let mut done = go(end.take(), k);\n\n        // Čvorovi grupe idu jedan po jedan ispred sređenog dela. Prvi iz\n        // grupe tako završi na njenom kraju.\n        while let Some(mut node) = list {\n            list = node.next.take();\n            node.next = done;\n            done = Some(node);\n        }\n        done\n    }\n\n    go(head, k)\n}\n",
  "stack": "use leetcode_types::ListNode;\n\npub fn reverse_k_group(\n    // Lista je naša: čvorovi se iz nje sele u rezultat.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    let k = k as usize;\n    let mut result = None;\n\n    // Mesto na kraju rezultata, u koje staje sledeći čvor.\n    let mut tail = &mut result;\n    let mut stack = Vec::with_capacity(k);\n\n    while let Some(mut node) = head {\n        head = node.next.take();\n        stack.push(node);\n\n        // Grupa je puna. Poslednji stavljen izlazi prvi, pa se ona sama\n        // obrne dok se prazni.\n        if stack.len() == k {\n            while let Some(node) = stack.pop() {\n                tail = &mut tail.insert(node).next;\n            }\n        }\n    }\n\n    // Ostatak nije puna grupa: ide od dna steka, dakle starim redom.\n    for rest in stack {\n        tail = &mut tail.insert(rest).next;\n    }\n\n    result\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 10,
    "node_vector": 163.7,
    "recursive": 59.2,
    "stack": 83,
    "in_place": 77.8
   },
   {
    "n": 30,
    "node_vector": 299.1,
    "recursive": 184.3,
    "stack": 171,
    "in_place": 171.9
   },
   {
    "n": 100,
    "node_vector": 765.2,
    "recursive": 746.5,
    "stack": 535.6,
    "in_place": 524.9
   },
   {
    "n": 300,
    "node_vector": 2092.9,
    "recursive": 2591.9,
    "stack": 1561.5,
    "in_place": 1601.1
   },
   {
    "n": 1000,
    "node_vector": 6504.1,
    "recursive": 8802.8,
    "stack": 4763.3,
    "in_place": 5253.9
   },
   {
    "n": 3000,
    "node_vector": 19130.6,
    "recursive": 26976,
    "stack": 13879,
    "in_place": 15538
   },
   {
    "n": 10000,
    "node_vector": 69864.6,
    "recursive": 94546.5,
    "stack": 55450.4,
    "in_place": 58336.9
   }
  ],
  "large": [
   {
    "n": 10,
    "node_vector": 165.6,
    "recursive": 60.8,
    "stack": 83.8,
    "in_place": 62.4
   },
   {
    "n": 30,
    "node_vector": 302.8,
    "recursive": 168.9,
    "stack": 189.3,
    "in_place": 144.2
   },
   {
    "n": 100,
    "node_vector": 792.1,
    "recursive": 597.1,
    "stack": 677.7,
    "in_place": 563.2
   },
   {
    "n": 300,
    "node_vector": 2291.9,
    "recursive": 2112.9,
    "stack": 2280.7,
    "in_place": 2012.1
   },
   {
    "n": 1000,
    "node_vector": 7090.6,
    "recursive": 7648.2,
    "stack": 6969.5,
    "in_place": 6683.6
   },
   {
    "n": 3000,
    "node_vector": 22112.5,
    "recursive": 26645.4,
    "stack": 22318.2,
    "in_place": 24214.2
   },
   {
    "n": 10000,
    "node_vector": 66767.4,
    "recursive": 72486.8,
    "stack": 69241.9,
    "in_place": 66985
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
     "chunks",
     "chunks.html"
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
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
