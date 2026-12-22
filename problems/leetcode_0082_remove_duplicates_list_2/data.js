// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_table": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Vrednosti su od -100 do 100, dakle njih 201. Dodavanjem 100 svaka\n    // postaje indeks od 0 do 200.\n    let index = |val: i32| (val + 100) as usize;\n    let mut count = [0u16; 201];\n\n    // Prvi prolaz samo čita.\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        count[index(current.val)] += 1;\n        node = current.next.as_deref();\n    }\n\n    // Drugi prolaz: slot je mesto u kom stoji čvor o kom se odlučuje.\n    let mut slot = &mut head;\n    while let Some(current) = slot.as_deref() {\n        if count[index(current.val)] == 1 {\n            // Jedini je sa tom vrednošću: ostaje, pređi na sledeće mesto.\n            slot = &mut slot.as_mut().unwrap().next;\n        } else {\n            // Na mesto čvora dolazi njegov ostatak. slot se ne pomera.\n            *slot = slot.take().unwrap().next;\n        }\n    }\n\n    head\n}\n",
  "guard_node": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Čuvar stoji ispred rezultata, pa poslednji čvor uvek postoji, čak i\n    // dok je rezultat prazan. Njegova vrednost se nikad ne čita.\n    let mut guard = ListNode::new(0);\n    let mut last = &mut guard;\n\n    while let Some(mut node) = head {\n        // Odvoji prvi čvor od ostatka.\n        head = node.next.take();\n\n        // Potroši celu njegovu grupu.\n        let mut repeated = false;\n        while let Some(copy) = head.take_if(|next| next.val == node.val) {\n            head = copy.next;\n            repeated = true;\n        }\n\n        // Samo čvor bez para ide u rezultat, i postaje novi poslednji.\n        if !repeated {\n            last = last.next.insert(node);\n        }\n    }\n\n    // Rezultat je sve iza čuvara.\n    guard.next\n}\n",
  "in_place": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Mesto u kom stoji prvi nerešen čvor: prvo head, a posle toga polje\n    // next poslednjeg čvora koji ostaje.\n    let mut slot = &mut head;\n\n    while let Some(node) = slot.as_deref() {\n        let val = node.val;\n        if node.next.as_ref().is_some_and(|next| next.val == val) {\n            // Grupa: vadi čvorove dok imaju tu vrednost, i prvi među njima.\n            // Na isto mesto svaki put dolazi ostatak liste.\n            while let Some(copy) = slot.take_if(|first| first.val == val) {\n                *slot = copy.next;\n            }\n        } else {\n            // Čvor je jedini: ostaje, i mesto se pomera iza njega.\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n    }\n\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn delete_duplicates(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    fn go(list: List) -> List {\n        // Prazna lista: nema šta da se briše.\n        let mut node = list?;\n        let mut rest = node.next.take();\n\n        // Preskoči sve čvorove sa istom vrednošću i zapamti da ih je bilo.\n        let mut repeated = false;\n        while let Some(copy) = rest.take_if(|next| next.val == node.val) {\n            rest = copy.next;\n            repeated = true;\n        }\n\n        // rest sada počinje drugom vrednošću, pa je to isti, manji zadatak.\n        let rest = go(rest);\n        if repeated {\n            // Ni prvi čvor grupe ne ostaje.\n            return rest;\n        }\n        node.next = rest;\n        Some(node)\n    }\n\n    go(head)\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 3,
    "count_table": 50.2,
    "recursive": 47.4,
    "guard_node": 42.5,
    "in_place": 41.5
   },
   {
    "n": 10,
    "count_table": 148.1,
    "recursive": 149.7,
    "guard_node": 135.2,
    "in_place": 133.4
   },
   {
    "n": 30,
    "count_table": 417.1,
    "recursive": 448.6,
    "guard_node": 388.9,
    "in_place": 382.4
   },
   {
    "n": 100,
    "count_table": 1350.6,
    "recursive": 1644.8,
    "guard_node": 1260.5,
    "in_place": 1267.7
   },
   {
    "n": 200,
    "count_table": 2676.1,
    "recursive": 3372.7,
    "guard_node": 2529.2,
    "in_place": 2516.5
   },
   {
    "n": 300,
    "count_table": 3991.2,
    "recursive": 5109.4,
    "guard_node": 3720.8,
    "in_place": 3767.9
   }
  ],
  "distinct": [
   {
    "n": 3,
    "count_table": 24.7,
    "recursive": 21.4,
    "guard_node": 15.5,
    "in_place": 11
   },
   {
    "n": 10,
    "count_table": 60.4,
    "recursive": 59.3,
    "guard_node": 35.8,
    "in_place": 26.5
   },
   {
    "n": 30,
    "count_table": 165.7,
    "recursive": 161.8,
    "guard_node": 90.5,
    "in_place": 68.5
   },
   {
    "n": 100,
    "count_table": 436.8,
    "recursive": 529,
    "guard_node": 296.3,
    "in_place": 225.8
   },
   {
    "n": 200,
    "count_table": 847,
    "recursive": 1068.3,
    "guard_node": 538.1,
    "in_place": 491
   }
  ],
  "long": [
   {
    "n": 3,
    "count_table": 55.1,
    "recursive": 48.6,
    "guard_node": 39.4,
    "in_place": 42.9
   },
   {
    "n": 10,
    "count_table": 142.9,
    "recursive": 113.8,
    "guard_node": 113,
    "in_place": 109.3
   },
   {
    "n": 30,
    "count_table": 421.1,
    "recursive": 340.1,
    "guard_node": 344.7,
    "in_place": 333.9
   },
   {
    "n": 100,
    "count_table": 1341.2,
    "recursive": 1094.3,
    "guard_node": 1112.9,
    "in_place": 1080.7
   },
   {
    "n": 200,
    "count_table": 2654.6,
    "recursive": 2178.3,
    "guard_node": 2210.7,
    "in_place": 2148.6
   },
   {
    "n": 300,
    "count_table": 3993.3,
    "recursive": 3259.3,
    "guard_node": 3296.3,
    "in_place": 3214.1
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "Array",
     "niz.html"
    ],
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
