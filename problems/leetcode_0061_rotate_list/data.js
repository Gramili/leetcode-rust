// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cut_and_join": "use leetcode_types::ListNode;\n\npub fn rotate_right(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    // Prvi prolaz samo čita, pa je dovoljna obična referenca.\n    let mut length = 0;\n    let mut current = &head;\n    while let Some(node) = current {\n        length += 1;\n        current = &node.next;\n    }\n\n    // Prazna lista se vraća odmah, jer deljenje nulom prekida program.\n    if length == 0 {\n        return head;\n    }\n    let shift = k % length;\n\n    // Ceo broj krugova: lista je već tačna, i ništa se ne dira.\n    if shift == 0 {\n        return head;\n    }\n\n    // Dođi do mesta reza. cut nije čvor, nego mesto: polje next čvora koji\n    // će biti poslednji. Ispred njega ostaje length - shift čvorova.\n    let mut cut = &mut head;\n    for _ in 0..length - shift {\n        cut = &mut cut.as_mut().unwrap().next;\n    }\n\n    // Rez: u mestu ostaje None, pa je prvi deo time već pravilno završen.\n    let mut tail = cut.take();\n\n    // Dođi do kraja otkačenog dela i tu zakači stari početak.\n    let mut end = &mut tail;\n    while let Some(node) = end {\n        end = &mut node.next;\n    }\n    *end = head;\n    tail\n}\n",
  "node_vector": "use leetcode_types::ListNode;\n\npub fn rotate_right(\n    // Lista je naša: sme da se rastavi na čvorove.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    // Otkači čvor po čvor. Posle petlje je head prazan, a svaki čvor je\n    // u nizu, sam za sebe.\n    let mut nodes = Vec::new();\n    while let Some(mut node) = head {\n        head = node.next.take();\n        nodes.push(node);\n    }\n\n    // Deljenje nulom bi prekinulo program, pa prazna lista izlazi ovde.\n    if nodes.is_empty() {\n        return None;\n    }\n\n    // Metoda isečaka koja radi baš ono što zadatak traži. Njen argument ne\n    // sme da bude veći od dužine, pa ide ostatak pri deljenju.\n    let shift = k as usize % nodes.len();\n    nodes.rotate_right(shift);\n\n    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.\n    while let Some(mut node) = nodes.pop() {\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n",
  "one_by_one": "use leetcode_types::ListNode;\n\npub fn rotate_right(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    // Dužina je potrebna da bi se k smanjilo. Prolaz samo čita.\n    let mut length = 0;\n    let mut current = &head;\n    while let Some(node) = current {\n        length += 1;\n        current = &node.next;\n    }\n\n    // Prazna lista nema ostatak pri deljenju, a ni šta da se pomera.\n    if length == 0 {\n        return head;\n    }\n\n    // Posle length pomeranja lista je opet ista, pa se broji samo ostatak.\n    // Bez toga bi k = 2 000 000 000 značilo dve milijarde prolaza.\n    for _ in 0..k % length {\n        // Dođi do mesta u kom stoji poslednji čvor. Pošto svaki čvor zna\n        // samo za sledećeg, to svaki put znači hod kroz celu listu.\n        let mut slot = &mut head;\n        while slot.as_ref().unwrap().next.is_some() {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n\n        // Izvadi ga, zakači celu listu iza njega i proglasi ga početkom.\n        let mut last = slot.take().unwrap();\n        last.next = head;\n        head = Some(last);\n    }\n    head\n}\n",
  "three_reversals": "use leetcode_types::ListNode;\n\npub fn rotate_right(\n    // Lista je naša: sme da se menja na mestu.\n    head: Option<Box<ListNode>>,\n    k: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Skida najviše `count` čvorova sa početka liste `from` i stavlja ih,\n    /// jedan po jedan, ispred nove liste. Time im se redosled obrće.\n    /// Vraća novu listu, ostatak stare i broj premeštenih.\n    fn reverse(mut from: List, count: i32) -> (List, List, i32) {\n        let mut onto = None;\n        let mut moved = 0;\n        while moved < count {\n            let Some(mut node) = from else { break };\n            from = node.next.take();\n            node.next = onto;\n            onto = Some(node);\n            moved += 1;\n        }\n        (onto, from, moved)\n    }\n\n    // Prvo obrtanje usput izbroji čvorove, pa poseban prolaz ne treba.\n    let (reversed, _, length) = reverse(head, i32::MAX);\n    if length == 0 {\n        return None;\n    }\n    let shift = k % length;\n\n    // U obrnutoj listi su prvih shift čvorova baš oni koji idu napred, ali\n    // naopako. Drugo obrtanje ih ispravi, a treće isto uradi sa ostalima.\n    let (mut front, back, _) = reverse(reversed, shift);\n    let (back, _, _) = reverse(back, length);\n\n    // Oba dela su sada u dobrom redosledu. Ostatak se kači na kraj prvog\n    // dela, a do kraja liste se stiže samo hodom.\n    let mut slot = &mut front;\n    while let Some(node) = slot {\n        slot = &mut node.next;\n    }\n    *slot = back;\n    front\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 3,
    "one_by_one": 30.5,
    "node_vector": 68.4,
    "three_reversals": 31.9,
    "cut_and_join": 29.6
   },
   {
    "n": 10,
    "one_by_one": 92.7,
    "node_vector": 178.4,
    "three_reversals": 51.1,
    "cut_and_join": 36.6
   },
   {
    "n": 30,
    "one_by_one": 695.7,
    "node_vector": 333.1,
    "three_reversals": 159.5,
    "cut_and_join": 116.8
   },
   {
    "n": 100,
    "one_by_one": 5994.9,
    "node_vector": 566.2,
    "three_reversals": 491.4,
    "cut_and_join": 410.2
   },
   {
    "n": 300,
    "one_by_one": 49503.1,
    "node_vector": 1682.5,
    "three_reversals": 1660.3,
    "cut_and_join": 1409.3
   },
   {
    "n": 500,
    "one_by_one": 135025.6,
    "node_vector": 2948,
    "three_reversals": 3168.2,
    "cut_and_join": 2812.8
   },
   {
    "n": 1000,
    "one_by_one": 775493.2,
    "node_vector": 5031.1,
    "three_reversals": 6284.9,
    "cut_and_join": 4980.2
   },
   {
    "n": 10000,
    "one_by_one": null,
    "node_vector": 57393.1,
    "three_reversals": 67078.1,
    "cut_and_join": 56451.3
   }
  ],
  "one": [
   {
    "n": 3,
    "one_by_one": 30.5,
    "node_vector": 76.3,
    "three_reversals": 32.5,
    "cut_and_join": 26.3
   },
   {
    "n": 10,
    "one_by_one": 36,
    "node_vector": 160.1,
    "three_reversals": 42.3,
    "cut_and_join": 34.9
   },
   {
    "n": 30,
    "one_by_one": 103.9,
    "node_vector": 237,
    "three_reversals": 120.2,
    "cut_and_join": 97
   },
   {
    "n": 100,
    "one_by_one": 359.4,
    "node_vector": 537,
    "three_reversals": 384.9,
    "cut_and_join": 362.6
   },
   {
    "n": 300,
    "one_by_one": 1161,
    "node_vector": 1410.8,
    "three_reversals": 1281.2,
    "cut_and_join": 1131.6
   },
   {
    "n": 500,
    "one_by_one": 1825,
    "node_vector": 2200.4,
    "three_reversals": 1980.4,
    "cut_and_join": 1838.5
   },
   {
    "n": 1000,
    "one_by_one": 3754.8,
    "node_vector": 4292.1,
    "three_reversals": 4013.5,
    "cut_and_join": 3735.4
   },
   {
    "n": 10000,
    "one_by_one": 44272,
    "node_vector": 47070.7,
    "three_reversals": 47248.9,
    "cut_and_join": 45542.1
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Cycle and stride",
     "ciklus-i-korak.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "rotate_left and rotate_right",
     "rotate-left-i-rotate-right.html"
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
