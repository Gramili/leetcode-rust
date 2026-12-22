// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fast_slow": "use leetcode_types::ListNode;\n\npub fn remove_nth_from_end(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    n: i32,\n) -> Option<Box<ListNode>> {\n    // Spori će menjati listu, pa niko drugi ne sme da gleda u nju.\n    // Zato brzi dobija svoju kopiju.\n    let copy = head.clone();\n\n    // Brzi kreće prvi i odmiče n čvorova.\n    let mut fast = &copy;\n    for _ in 0..n {\n        fast = &fast.as_ref().unwrap().next;\n    }\n\n    // Dalje idu zajedno, pa razmak ostaje n. Kad brzi stigne do kraja,\n    // spori je tačno na mestu čvora koji treba ukloniti.\n    let mut slow = &mut head;\n    while let Some(node) = fast {\n        fast = &node.next;\n        slow = &mut slow.as_mut().unwrap().next;\n    }\n\n    // Na mesto uklonjenog čvora dolazi ostatak liste iza njega.\n    *slow = slow.take().and_then(|node| node.next);\n    head\n}\n",
  "node_vector": "use leetcode_types::ListNode;\n\npub fn remove_nth_from_end(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n    n: i32,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Posle petlje je head prazan, a svaki čvor je\n    // u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(node);\n    }\n\n    // U nizu se mesto od kraja odmah pretvara u mesto od početka.\n    let index = nodes.len() - n as usize;\n    nodes.remove(index);\n\n    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn remove_nth_from_end(\n    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.\n    head: Option<Box<ListNode>>,\n    n: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Vraća listu bez n-tog čvora od kraja i broj čvorova u njoj pre\n    /// uklanjanja.\n    fn go(list: List, n: i32) -> (List, i32) {\n        // Kraj liste: odavde počinje brojanje.\n        let Some(mut node) = list else {\n            return (None, 0);\n        };\n\n        // Prvo reši ostatak. Tek kad se on vrati, zna se koliko čvorova\n        // stoji iza ovog.\n        let (rest, after) = go(node.next.take(), n);\n        let position = after + 1;\n\n        if position == n {\n            // Ovaj čvor se preskače: prethodni dobija ostatak iza njega.\n            (rest, position)\n        } else {\n            node.next = rest;\n            (Some(node), position)\n        }\n    }\n\n    go(head, n).0\n}\n",
  "two_pass": "use leetcode_types::ListNode;\n\npub fn remove_nth_from_end(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    n: i32,\n) -> Option<Box<ListNode>> {\n    // Prvi prolaz samo čita, pa je dovoljna obična referenca.\n    let mut length = 0;\n    let mut current = &head;\n    while let Some(node) = current {\n        length += 1;\n        current = &node.next;\n    }\n\n    // Drugi prolaz: slot je mesto u kom stoji čvor, a ne sam čvor. Na\n    // početku je to head, pa ni uklanjanje prvog nije poseban slučaj.\n    let mut slot = &mut head;\n    for _ in 0..length - n {\n        slot = &mut slot.as_mut().unwrap().next;\n    }\n\n    // Izvadi čvor, a na njegovo mesto stavi ostatak liste iza njega.\n    *slot = slot.take().and_then(|node| node.next);\n    head\n}\n"
 },
 "bench": {
  "last": [
   {
    "n": 10,
    "node_vector": 225.8,
    "recursive": 74.5,
    "fast_slow": 268.8,
    "two_pass": 43.4
   },
   {
    "n": 30,
    "node_vector": 352.7,
    "recursive": 294,
    "fast_slow": 871.1,
    "two_pass": 117.1
   },
   {
    "n": 100,
    "node_vector": 830,
    "recursive": 1288.1,
    "fast_slow": 3291.1,
    "two_pass": 539.7
   },
   {
    "n": 300,
    "node_vector": 2940.2,
    "recursive": 4559.7,
    "fast_slow": 10896.7,
    "two_pass": 2497.7
   },
   {
    "n": 1000,
    "node_vector": 7693.9,
    "recursive": 14856.3,
    "fast_slow": 41294.1,
    "two_pass": 6805.5
   },
   {
    "n": 3000,
    "node_vector": 19277.6,
    "recursive": 48669.5,
    "fast_slow": 122359.9,
    "two_pass": 14380.9
   },
   {
    "n": 10000,
    "node_vector": 58605.1,
    "recursive": 157533.5,
    "fast_slow": 388828.3,
    "two_pass": 45895.9
   }
  ],
  "first": [
   {
    "n": 10,
    "node_vector": 246.3,
    "recursive": 81.5,
    "fast_slow": 273,
    "two_pass": 36.6
   },
   {
    "n": 30,
    "node_vector": 300.4,
    "recursive": 293.2,
    "fast_slow": 884.9,
    "two_pass": 105.4
   },
   {
    "n": 100,
    "node_vector": 895.6,
    "recursive": 1284.4,
    "fast_slow": 3260.7,
    "two_pass": 441.4
   },
   {
    "n": 300,
    "node_vector": 3150.1,
    "recursive": 4547.6,
    "fast_slow": 10643.7,
    "two_pass": 2163.7
   },
   {
    "n": 1000,
    "node_vector": 7294.3,
    "recursive": 14041.2,
    "fast_slow": 41865.5,
    "two_pass": 4422.3
   },
   {
    "n": 3000,
    "node_vector": 21255.1,
    "recursive": 46575,
    "fast_slow": 117367.6,
    "two_pass": 12673
   },
   {
    "n": 10000,
    "node_vector": 62719.7,
    "recursive": 155430.7,
    "fast_slow": 404483.7,
    "two_pass": 26923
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
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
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
