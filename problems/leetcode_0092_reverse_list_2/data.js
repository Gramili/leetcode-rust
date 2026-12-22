// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "use leetcode_types::ListNode;\n\npub fn reverse_between(\n    // Lista je naša: sme da se menja na mestu.\n    mut head: Option<Box<ListNode>>,\n    left: i32,\n    right: i32,\n) -> Option<Box<ListNode>> {\n    // Mesto u kom stoji čvor broj left. Za left = 1 je to sam head, pa\n    // početak liste nije poseban slučaj.\n    let mut slot = &mut head;\n    for _ in 1..left {\n        slot = &mut slot.as_mut().unwrap().next; // ka početku dela\n    }\n\n    // Rez: sve od početka dela je otkačeno, a u listi ostaje rupa.\n    let mut rest = slot.take();\n\n    // Čvorovi iz dela se skidaju sa ostatka i slažu jedan ispred drugog.\n    // Ko je prvi skinut, završi poslednji, pa se redosled obrne.\n    let mut done = None;\n    for _ in left..=right {\n        let mut node = rest.unwrap();\n        rest = node.next.take();\n        node.next = done;\n        done = Some(node);\n    }\n\n    // Rupa se popuni obrnutim delom.\n    *slot = done;\n\n    // Kraj dela je sada onaj čvor koji je bio prvi. Do njega se ide kroz\n    // sam deo, i tu se prikači ostatak, koji nije ni diran.\n    for _ in left..=right {\n        slot = &mut slot.as_mut().unwrap().next; // ka kraju dela\n    }\n    *slot = rest;\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn reverse_between(\n    head: Option<Box<ListNode>>,\n    left: i32,\n    right: i32,\n) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Upisuje u `slot` prvih `count` čvorova liste obrnuto, pa ostatak.\n    /// Vraća mesto na kom počinje ostatak: tu pozivalac stavlja svoj čvor.\n    fn turn(list: List, count: i32, slot: &mut List) -> &mut List {\n        // Deo je potrošen: sve što je preostalo ide na kraj netaknuto.\n        if count == 0 {\n            *slot = list;\n            return slot;\n        }\n        let mut node = list.unwrap();\n        // Prvo svi iza ovog čvora, jer oni u rezultatu idu ispred njega.\n        let end = turn(node.next.take(), count - 1, slot);\n        // Čvor staje između već obrnutih i ostatka.\n        node.next = end.take();\n        &mut end.insert(node).next\n    }\n\n    /// Dok deo ne počne, čvor zadržava svoje mesto, a posao se prepušta\n    /// istom pitanju za kraću listu: i left i right su za jedan manji.\n    fn walk(list: List, left: i32, right: i32) -> List {\n        if left > 1 {\n            let mut node = list?;\n            node.next = walk(node.next.take(), left - 1, right - 1);\n            return Some(node);\n        }\n        let mut result = None;\n        turn(list, right, &mut result);\n        result\n    }\n\n    walk(head, left, right)\n}\n",
  "stack": "use leetcode_types::ListNode;\n\npub fn reverse_between(\n    mut head: Option<Box<ListNode>>,\n    left: i32,\n    right: i32,\n) -> Option<Box<ListNode>> {\n    // slot je mesto u kom stoji čvor, a ne sam čvor. Posle hoda je to\n    // mesto čvora broj left: head, ili polje next njegovog prethodnika.\n    let mut slot = &mut head;\n    for _ in 1..left {\n        slot = &mut slot.as_mut().unwrap().next;\n    }\n\n    // Čvorovi se otkače jedan po jedan. Poslednji skinut je na vrhu.\n    let mut rest = slot.take();\n    let mut stack = Vec::with_capacity((right - left + 1) as usize);\n    for _ in left..=right {\n        let mut node = rest.unwrap();\n        rest = node.next.take();\n        stack.push(node);\n    }\n\n    // Sa vrha silaze obrnutim redom. insert upiše čvor u mesto i vrati\n    // referencu na njega, pa je sledeće mesto njegovo polje next.\n    while let Some(node) = stack.pop() {\n        slot = &mut slot.insert(node).next;\n    }\n    // Iza poslednjeg ide deo liste koji nije ni diran.\n    *slot = rest;\n    head\n}\n",
  "value_swap": "use leetcode_types::ListNode;\n\npub fn reverse_between(\n    mut head: Option<Box<ListNode>>,\n    left: i32,\n    right: i32,\n) -> Option<Box<ListNode>> {\n    // Za svaki čvor od left do right pamti se gde mu je vrednost. U nizu\n    // su reference kroz koje sme da se piše, a ne kopije brojeva.\n    let mut spots: Vec<&mut i32> = Vec::new();\n    let mut rest = head.as_deref_mut();\n    for at in 1..=right {\n        // Zadatak garantuje right <= n, pa se ovde izlazi samo na kraju\n        // neispravnog ulaza.\n        let Some(node) = rest else { break };\n        if at >= left {\n            spots.push(&mut node.val);\n        }\n        // val i next su odvojena polja, pa smeju da budu pozajmljena\n        // u isto vreme.\n        rest = node.next.as_deref_mut();\n    }\n\n    // Prvi menja mesto sa poslednjim, pa se oba skidaju sa krajeva.\n    // Kad ostane jedan broj ili nijedan, šablon više ne odgovara.\n    let mut middle = &mut spots[..];\n    while let [first, inner @ .., last] = middle {\n        std::mem::swap(*first, *last);\n        middle = inner;\n    }\n    head\n}\n"
 },
 "bench": {
  "middle": [
   {
    "n": 4,
    "value_swap": 41,
    "stack": 41.8,
    "recursive": 25.9,
    "in_place": 16.9
   },
   {
    "n": 10,
    "value_swap": 98.3,
    "stack": 63.5,
    "recursive": 47.3,
    "in_place": 27.4
   },
   {
    "n": 30,
    "value_swap": 170.6,
    "stack": 135.9,
    "recursive": 206.2,
    "in_place": 87
   },
   {
    "n": 100,
    "value_swap": 378.3,
    "stack": 426.7,
    "recursive": 677.6,
    "in_place": 292.1
   },
   {
    "n": 300,
    "value_swap": 898.2,
    "stack": 1269.6,
    "recursive": 2033.7,
    "in_place": 881.7
   },
   {
    "n": 500,
    "value_swap": 1396.2,
    "stack": 2071.2,
    "recursive": 3505.3,
    "in_place": 1455.7
   },
   {
    "n": 1000,
    "value_swap": 2676.6,
    "stack": 4027.4,
    "recursive": 7727.7,
    "in_place": 2895.3
   }
  ],
  "whole": [
   {
    "n": 4,
    "value_swap": 43.9,
    "stack": 53.2,
    "recursive": 31.1,
    "in_place": 20.5
   },
   {
    "n": 10,
    "value_swap": 194.1,
    "stack": 88.6,
    "recursive": 64.1,
    "in_place": 38.5
   },
   {
    "n": 30,
    "value_swap": 228.5,
    "stack": 223.2,
    "recursive": 207.9,
    "in_place": 122.9
   },
   {
    "n": 100,
    "value_swap": 494,
    "stack": 687.6,
    "recursive": 660.6,
    "in_place": 437
   },
   {
    "n": 300,
    "value_swap": 1262.8,
    "stack": 1994.7,
    "recursive": 1949.2,
    "in_place": 1337.2
   },
   {
    "n": 500,
    "value_swap": 1999.3,
    "stack": 3300.5,
    "recursive": 3727.8,
    "in_place": 2239.1
   },
   {
    "n": 1000,
    "value_swap": 4110.5,
    "stack": 6685.2,
    "recursive": 8001,
    "in_place": 4272.3
   }
  ],
  "short": [
   {
    "n": 4,
    "value_swap": 44.9,
    "stack": 53.1,
    "recursive": 30.5,
    "in_place": 20.3
   },
   {
    "n": 10,
    "value_swap": 56,
    "stack": 62.8,
    "recursive": 49.6,
    "in_place": 30.2
   },
   {
    "n": 30,
    "value_swap": 82,
    "stack": 97,
    "recursive": 138.1,
    "in_place": 65.1
   },
   {
    "n": 100,
    "value_swap": 168.8,
    "stack": 194.2,
    "recursive": 433.4,
    "in_place": 158.7
   },
   {
    "n": 300,
    "value_swap": 460.8,
    "stack": 484.4,
    "recursive": 1299.2,
    "in_place": 453.5
   },
   {
    "n": 500,
    "value_swap": 724.7,
    "stack": 776.3,
    "recursive": 2257.3,
    "in_place": 745
   },
   {
    "n": 1000,
    "value_swap": 1292.7,
    "stack": 1415.4,
    "recursive": 4892.1,
    "in_place": 1386.2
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "let else",
     "let-else.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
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
