// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copy_next": "use leetcode_types::ListNode;\n\npub fn delete_node(\n    // Samo ovaj čvor: prethodnik se odavde ne vidi.\n    node: &mut ListNode,\n) {\n    // Sledeći se izvadi iz liste. Zadatak obećava da postoji.\n    let next = node.next.take().expect(\"čvor nije poslednji\");\n    // Sve iz njega, i vrednost i strelica ka ostatku, prelazi ovamo. Stara\n    // vrednost je time prepisana, a prazna kutija se oslobodi.\n    *node = *next;\n}\n",
  "shift_values": "use leetcode_types::ListNode;\n\npub fn delete_node(\n    // Samo ovaj čvor: prethodnik se odavde ne vidi.\n    node: &mut ListNode,\n) {\n    let mut current = node;\n    loop {\n        // Vrednost sledećeg dolazi na jedno mesto ranije.\n        let next = current.next.as_deref().expect(\"čvor nije poslednji\");\n        current.val = next.val;\n        if next.next.is_none() {\n            break;\n        }\n        current = current.next.as_deref_mut().unwrap();\n    }\n    // Poslednja vrednost sada stoji dvaput, pa je poslednji čvor višak.\n    current.next = None;\n}\n"
 },
 "bench": {
  "in_order": [
   {
    "n": 10,
    "shift_values": 38.11,
    "copy_next": 20.85
   },
   {
    "n": 30,
    "shift_values": 75.77,
    "copy_next": 22.11
   },
   {
    "n": 100,
    "shift_values": 212.85,
    "copy_next": 20.15
   },
   {
    "n": 300,
    "shift_values": 574.82,
    "copy_next": 18.77
   },
   {
    "n": 1000,
    "shift_values": 1864.57,
    "copy_next": 17.71
   }
  ],
  "scattered": [
   {
    "n": 10,
    "shift_values": 51.75,
    "copy_next": 26
   },
   {
    "n": 30,
    "shift_values": 92.65,
    "copy_next": 24.73
   },
   {
    "n": 100,
    "shift_values": 239.46,
    "copy_next": 23.56
   },
   {
    "n": 300,
    "shift_values": 626.35,
    "copy_next": 22.17
   },
   {
    "n": 1000,
    "shift_values": 2098.14,
    "copy_next": 21.9
   }
  ],
  "value": [
   {
    "n": 4,
    "copy_next": 15.28,
    "unlink": 17.03
   },
   {
    "n": 64,
    "copy_next": 19.44,
    "unlink": 19.16
   },
   {
    "n": 1024,
    "copy_next": 320.57,
    "unlink": 98.75
   },
   {
    "n": 16384,
    "copy_next": 2916.88,
    "unlink": 148.62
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
     "Node skipping",
     "preskakanje-cvora.html"
    ],
    [
     "Shifting values",
     "pomeranje-vrednosti.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "as_deref_mut",
     "as-deref-mut.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "take",
     "take.html"
    ]
   ]
  ]
 ]
};
