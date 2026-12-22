// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "iterative": "use leetcode_types::ListNode;\n\npub fn reverse_list(\n    // Lista je naša: čvorovi prelaze iz nje u novu, jedan po jedan.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    let mut rest = head; // još nije obrnuto\n    let mut reversed = None; // već obrnuto\n\n    // Čvor izlazi iz rest zajedno sa svime što je iza njega.\n    while let Some(mut node) = rest {\n        // Ostatak se vraća u rest, a čvor ostaje sam.\n        rest = node.next.take();\n        // Strelica se okreće ka čvoru koji je pre bio ispred.\n        node.next = reversed;\n        // Čvor je novi početak obrnutog dela.\n        reversed = Some(node);\n    }\n    reversed\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn reverse_list(\n    // Lista je naša: svaki poziv preuzme po jedan čvor.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// U prazno mesto `slot` upiše obrnutu listu. Vraća prazno mesto iza\n    /// njenog poslednjeg čvora: tu pozivalac stavlja svoj čvor.\n    fn turn(list: List, slot: &mut List) -> &mut List {\n        let Some(mut node) = list else {\n            return slot; // nema čvorova, mesto ostaje prazno\n        };\n        // Prvo svi iza ovog čvora. On za to vreme čeka u ovom pozivu.\n        let end = turn(node.next.take(), slot);\n        // Svi su već poređani, pa je mesto ovog čvora iza njih.\n        &mut end.insert(node).next\n    }\n\n    let mut result = None;\n    turn(head, &mut result);\n    result\n}\n",
  "values_in_array": "use leetcode_types::ListNode;\n\npub fn reverse_list(\n    // Čvorovi ostaju gde jesu, menjaju se samo brojevi u njima.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Prvi prolaz: vrednosti redom u niz.\n    let mut values = Vec::new();\n    let mut current = head.as_deref();\n    while let Some(node) = current {\n        values.push(node.val);\n        current = node.next.as_deref();\n    }\n\n    // Drugi prolaz: lista ide od početka, a niz se čita od kraja.\n    let mut current = head.as_deref_mut();\n    for val in values.into_iter().rev() {\n        let node = current.unwrap(); // vrednosti ima koliko i čvorova\n        node.val = val;\n        current = node.next.as_deref_mut();\n    }\n    head\n}\n"
 },
 "bench": {
  "in_order": [
   {
    "n": 10,
    "values_in_array": 146.9,
    "recursive": 50,
    "iterative": 26.6
   },
   {
    "n": 30,
    "values_in_array": 268.1,
    "recursive": 172.5,
    "iterative": 84.8
   },
   {
    "n": 100,
    "values_in_array": 853,
    "recursive": 582.3,
    "iterative": 310.4
   },
   {
    "n": 300,
    "values_in_array": 2052.7,
    "recursive": 1768.6,
    "iterative": 934.7
   },
   {
    "n": 1000,
    "values_in_array": 6159,
    "recursive": 7691.1,
    "iterative": 3197.5
   },
   {
    "n": 3000,
    "values_in_array": 17991.5,
    "recursive": 26905.2,
    "iterative": 9460.4
   },
   {
    "n": 5000,
    "values_in_array": 29931.2,
    "recursive": 49734.7,
    "iterative": 16314.8
   }
  ],
  "scattered": [
   {
    "n": 10,
    "values_in_array": 150.1,
    "recursive": 53.7,
    "iterative": 30
   },
   {
    "n": 30,
    "values_in_array": 369.5,
    "recursive": 203.3,
    "iterative": 124.3
   },
   {
    "n": 100,
    "values_in_array": 1034.7,
    "recursive": 761.8,
    "iterative": 524.3
   },
   {
    "n": 300,
    "values_in_array": 2913.9,
    "recursive": 2419.7,
    "iterative": 1674.8
   },
   {
    "n": 1000,
    "values_in_array": 9893.8,
    "recursive": 10095.2,
    "iterative": 5789.9
   },
   {
    "n": 3000,
    "values_in_array": 38148.3,
    "recursive": 34735.4,
    "iterative": 20180.9
   },
   {
    "n": 5000,
    "values_in_array": 74950,
    "recursive": 71259.5,
    "iterative": 47141.8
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
     "Auxiliary array",
     "pomocni-niz.html"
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
     "Vec",
     "vec.html"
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
