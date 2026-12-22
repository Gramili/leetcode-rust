// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap": "use leetcode_types::ListNode;\nuse std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn merge_k_lists(\n    // U nizu ostaju ostaci lista, svaki na svom mestu.\n    mut lists: Vec<Option<Box<ListNode>>>,\n) -> Option<Box<ListNode>> {\n    // U hipu je po jedan par za svaku listu: vrednost njenog početka i\n    // njen redni broj. Reverse obrće poređenje, pa je na vrhu najmanji.\n    let mut heap = BinaryHeap::with_capacity(lists.len());\n    for (i, list) in lists.iter().enumerate() {\n        if let Some(node) = list {\n            heap.push(Reverse((node.val, i)));\n        }\n    }\n\n    // tail je uvek prazno mesto na kraju rezultata.\n    let mut head = None;\n    let mut tail = &mut head;\n\n    // Vrh hipa kaže u kojoj listi je najmanji preostali čvor.\n    while let Some(Reverse((_, i))) = heap.pop() {\n        let mut node = lists[i].take().unwrap();\n        lists[i] = node.next.take();\n\n        // Ta lista ima nov početak, pa se on prijavi hipu.\n        if let Some(next) = &lists[i] {\n            heap.push(Reverse((next.val, i)));\n        }\n\n        tail = &mut tail.insert(node).next;\n    }\n    head\n}\n",
  "one_by_one": "use leetcode_types::ListNode;\n\npub fn merge_k_lists(\n    // Liste su naše: svaka se troši čim dođe na red.\n    lists: Vec<Option<Box<ListNode>>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Spaja dve uređene liste, kao u zadatku 21: hoda po jednoj, a kad\n    /// druga ima manji broj, ostaci menjaju mesta.\n    fn merge(mut a: List, mut b: List) -> List {\n        let mut slot = &mut a;\n        while let Some(other) = &b {\n            while slot.as_ref().is_some_and(|node| node.val <= other.val) {\n                slot = &mut slot.as_mut().unwrap().next;\n            }\n            std::mem::swap(slot, &mut b);\n        }\n        a\n    }\n\n    // Rezultat raste, pa svako sledeće spajanje prelazi sve dužu listu.\n    let mut result = None;\n    for list in lists {\n        result = merge(result, list);\n    }\n    result\n}\n",
  "pairwise": "use leetcode_types::ListNode;\n\npub fn merge_k_lists(\n    // Niz je naš, pa međurezultati mogu da stoje u njemu.\n    mut lists: Vec<Option<Box<ListNode>>>,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Spaja dve uređene liste, kao u zadatku 21: hoda po jednoj, a kad\n    /// druga ima manji broj, ostaci menjaju mesta.\n    fn merge(mut a: List, mut b: List) -> List {\n        let mut slot = &mut a;\n        while let Some(other) = &b {\n            while slot.as_ref().is_some_and(|node| node.val <= other.val) {\n                slot = &mut slot.as_mut().unwrap().next;\n            }\n            std::mem::swap(slot, &mut b);\n        }\n        a\n    }\n\n    // gap je razmak između dve liste koje se spajaju: 1, pa 2, pa 4...\n    // Posle svakog kruga ostaje upola manje lista.\n    let mut gap = 1;\n    while gap < lists.len() {\n        // Lista bez para na kraju se preskače i čeka sledeći krug.\n        for i in (0..lists.len() - gap).step_by(2 * gap) {\n            let (left, right) = (lists[i].take(), lists[i + gap].take());\n            lists[i] = merge(left, right);\n        }\n        gap *= 2;\n    }\n\n    // Sve se skupilo u prvoj. Ako lista uopšte nema, odgovor je None.\n    lists.into_iter().next().flatten()\n}\n",
  "sort_nodes": "use leetcode_types::ListNode;\n\npub fn merge_k_lists(\n    // Liste su naše: smeju da se rastave na čvorove.\n    lists: Vec<Option<Box<ListNode>>>,\n) -> Option<Box<ListNode>> {\n    // Otkači sve čvorove, listu po listu. Prazne liste ne daju ništa.\n    let mut nodes = Vec::new();\n    for mut list in lists {\n        while let Some(mut node) = list {\n            list = node.next.take();\n            nodes.push(node);\n        }\n    }\n\n    // Sortiranje ne zna da je niz sastavljen od uređenih delova, ali ih\n    // biblioteka sama prepozna ako su dovoljno dugi.\n    nodes.sort_by_key(|node| node.val);\n\n    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.\n    let mut head = None;\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "sort_nodes": 254.7,
    "one_by_one": 73.9,
    "heap": 183.2,
    "pairwise": 71.9
   },
   {
    "n": 30,
    "sort_nodes": 533.8,
    "one_by_one": 413.2,
    "heap": 669.7,
    "pairwise": 267.1
   },
   {
    "n": 100,
    "sort_nodes": 2167.5,
    "one_by_one": 2743.8,
    "heap": 3682.1,
    "pairwise": 2353.9
   },
   {
    "n": 300,
    "sort_nodes": 7098.1,
    "one_by_one": 17116.6,
    "heap": 13814.8,
    "pairwise": 10210.9
   },
   {
    "n": 1000,
    "sort_nodes": 27325.2,
    "one_by_one": 150399.1,
    "heap": 55418.6,
    "pairwise": 43390.5
   },
   {
    "n": 3000,
    "sort_nodes": 94343.1,
    "one_by_one": 2169007.8,
    "heap": 186199.4,
    "pairwise": 171105.8
   },
   {
    "n": 10000,
    "sort_nodes": 440698,
    "one_by_one": 37188010.5,
    "heap": 747905.7,
    "pairwise": 734601.3
   }
  ],
  "long": [
   {
    "n": 10,
    "sort_nodes": 266.2,
    "one_by_one": 119.6,
    "heap": 264.4,
    "pairwise": 150.4
   },
   {
    "n": 30,
    "sort_nodes": 566.4,
    "one_by_one": 498.5,
    "heap": 789.6,
    "pairwise": 364.2
   },
   {
    "n": 100,
    "sort_nodes": 2073.8,
    "one_by_one": 1950,
    "heap": 3014.5,
    "pairwise": 1819.3
   },
   {
    "n": 300,
    "sort_nodes": 8229.3,
    "one_by_one": 6214.3,
    "heap": 9591.5,
    "pairwise": 5937.6
   },
   {
    "n": 1000,
    "sort_nodes": 25580.5,
    "one_by_one": 25227.6,
    "heap": 32190,
    "pairwise": 22697.7
   },
   {
    "n": 3000,
    "sort_nodes": 90652.5,
    "one_by_one": 94479.6,
    "heap": 100591,
    "pairwise": 74837.5
   },
   {
    "n": 10000,
    "sort_nodes": 440069.6,
    "one_by_one": 474590.3,
    "heap": 350720.2,
    "pairwise": 315991.4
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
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
     "Reverse",
     "reverse.html"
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
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
