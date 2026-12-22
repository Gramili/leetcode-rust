// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "deque": "use leetcode_types::ListNode;\nuse std::collections::VecDeque;\n\npub fn reorder_list(head: &mut Option<Box<ListNode>>) {\n    // Skida se čvor po čvor; svaki ulazi u red bez svog repa.\n    let mut nodes = VecDeque::new();\n    let mut rest = head.take();\n    while let Some(mut node) = rest {\n        rest = node.next.take();\n        nodes.push_back(node);\n    }\n\n    // Prazno mesto u koje staje sledeći čvor: prvo head, zatim next\n    // poslednjeg postavljenog.\n    let mut slot = head;\n    let mut from_front = true;\n    loop {\n        let node = if from_front {\n            nodes.pop_front()\n        } else {\n            nodes.pop_back()\n        };\n        let Some(node) = node else { break };\n        slot = &mut slot.insert(node).next;\n        from_front = !from_front;\n    }\n}\n",
  "move_last": "use leetcode_types::ListNode;\n\npub fn reorder_list(head: &mut Option<Box<ListNode>>) {\n    let mut at = head.as_deref_mut();\n    while let Some(node) = at {\n        // Iza ovog čvora su manje od dva čvora: ništa više ne putuje.\n        let tail = node.next.as_ref().and_then(|next| next.next.as_ref());\n        if tail.is_none() {\n            break;\n        }\n        // Mesto u kom stoji poslednji čvor liste.\n        let mut slot = &mut node.next;\n        while slot.as_ref().is_some_and(|last| last.next.is_some()) {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n        let mut last = slot.take().unwrap();\n        // Poslednji staje odmah iza ovog čvora, ispred ostatka.\n        last.next = node.next.take();\n        // Sledeći čvor iz prednjeg dela je iza upravo umetnutog.\n        at = node.next.insert(last).next.as_deref_mut();\n    }\n}\n",
  "split_reverse": "use leetcode_types::ListNode;\n\npub fn reorder_list(head: &mut Option<Box<ListNode>>) {\n    // Dužina, samo čitanjem.\n    let mut length = 0usize;\n    let mut at = head.as_deref();\n    while let Some(node) = at {\n        length += 1;\n        at = node.next.as_deref();\n    }\n\n    // Prednja polovina zadržava sredinu kad je dužina neparna.\n    let mut slot = &mut *head;\n    for _ in 0..length.div_ceil(2) {\n        slot = &mut slot.as_mut().unwrap().next;\n    }\n    let mut rest = slot.take();\n\n    // Obrtanje zadnje polovine: svaki čvor staje ispred prethodnih.\n    let mut back = None;\n    while let Some(mut node) = rest {\n        rest = node.next.take();\n        node.next = back;\n        back = Some(node);\n    }\n\n    // Preplitanje: iza svakog prednjeg čvora po jedan iz obrnute.\n    let mut front = head.as_deref_mut();\n    while let Some(node) = front {\n        let Some(mut other) = back else { break };\n        back = other.next.take();\n        other.next = node.next.take();\n        front = node.next.insert(other).next.as_deref_mut();\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "deque": 53.7,
    "move_last": 12.4,
    "split_reverse": 14.5
   },
   {
    "n": 10,
    "deque": 177.3,
    "move_last": 59.3,
    "split_reverse": 44.1
   },
   {
    "n": 30,
    "deque": 289.6,
    "move_last": 393.9,
    "split_reverse": 149.9
   },
   {
    "n": 100,
    "deque": 712.5,
    "move_last": 3666.9,
    "split_reverse": 596.6
   },
   {
    "n": 300,
    "deque": 2066.2,
    "move_last": 29998,
    "split_reverse": 1767.3
   },
   {
    "n": 1000,
    "deque": 6118.2,
    "move_last": 319159.1,
    "split_reverse": 6003.5
   },
   {
    "n": 3000,
    "deque": 20048.6,
    "move_last": 3709718,
    "split_reverse": 18914.5
   },
   {
    "n": 10000,
    "deque": 76189.2,
    "move_last": 50379365.7,
    "split_reverse": 67986.1
   },
   {
    "n": 50000,
    "deque": 355992.9,
    "move_last": null,
    "split_reverse": 353886
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Interleaving",
     "preplitanje.html"
    ],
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Reversing a linked list",
     "obrtanje-povezane-liste.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "VecDeque",
     "vecdeque.html"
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
