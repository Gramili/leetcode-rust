// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_insertion": "use leetcode_types::ListNode;\n\npub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    // Uređeni deo je niz adresa čvorova: do sredine se stiže odmah.\n    let mut nodes: Vec<Box<ListNode>> = Vec::new();\n    let mut rest = head;\n    while let Some(mut node) = rest {\n        rest = node.next.take();\n        // Binarna pretraga: prvo mesto iza svih manjih ili jednakih.\n        let at = nodes.partition_point(|placed| placed.val <= node.val);\n        // Sve desno od mesta se pomeri za jedno polje, jednim kopiranjem\n        // memorije, a ne korak po korak.\n        nodes.insert(at, node);\n    }\n\n    // Veze se prave otpozadi: svaki čvor odmah dobije svoj nastavak.\n    let mut sorted = None;\n    while let Some(mut node) = nodes.pop() {\n        node.next = sorted;\n        sorted = Some(node);\n    }\n    sorted\n}\n",
  "from_start": "use leetcode_types::ListNode;\n\npub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    // Uređeni deo je posebna lista. Na početku je prazan, a čvorovi u\n    // njega prelaze jedan po jedan, redom kojim stoje u ulazu.\n    let mut sorted: Option<Box<ListNode>> = None;\n    let mut rest = head;\n    while let Some(mut node) = rest {\n        // Čvor se otkači, a ostatak ulaza sačeka sledeći krug.\n        rest = node.next.take();\n\n        // Mesto je prvo polje u kom stoji veći čvor, ili kraj liste.\n        // Jednaki ostaju ispred, pa je redosled jednakih sačuvan.\n        let mut slot = &mut sorted;\n        while slot.as_ref().is_some_and(|next| next.val <= node.val) {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n\n        // Umetanje: čvor preuzme sve iza mesta, pa stane na njega.\n        node.next = slot.take();\n        *slot = Some(node);\n    }\n    sorted\n}\n",
  "remember_last": "use leetcode_types::ListNode;\n\npub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    let mut sorted: Option<Box<ListNode>> = None;\n    // Polje odmah iza prethodno umetnutog čvora, i njegova vrednost. Sve\n    // ispred tog polja je manje ili jednako toj vrednosti.\n    let mut slot = &mut sorted;\n    let mut last = i32::MIN;\n    let mut rest = head;\n    while let Some(mut node) = rest {\n        rest = node.next.take();\n\n        // Novi je manji od poslednjeg: mesto mu je negde ispred, a lista\n        // se ne čita unazad, pa potraga kreće od početka.\n        if node.val < last {\n            slot = &mut sorted;\n        }\n        // Napred dok je čvor na mestu manji ili jednak novom.\n        while slot.as_ref().is_some_and(|next| next.val <= node.val) {\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n\n        // Čvor staje na mesto, a polje iza njega je polazna tačka za\n        // sledeći.\n        last = node.val;\n        node.next = slot.take();\n        slot = &mut slot.insert(node).next;\n    }\n    sorted\n}\n",
  "values_sort": "use leetcode_types::ListNode;\n\npub fn insertion_sort_list(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    // Prvi prolaz samo čita: vrednosti redom u niz.\n    let mut values = Vec::new();\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        values.push(current.val);\n        node = current.next.as_deref();\n    }\n\n    // Brojevi u nizu se sortiraju bez ijedne veze.\n    values.sort_unstable();\n\n    // Drugi prolaz piše: čvorovi i veze ostaju gde su, menjaju se brojevi.\n    let mut node = head.as_deref_mut();\n    for value in values {\n        let current = node.unwrap();\n        current.val = value;\n        node = current.next.as_deref_mut();\n    }\n    head\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "values_sort": 229.7,
    "binary_insertion": 341.6,
    "from_start": 149.4,
    "remember_last": 138
   },
   {
    "n": 30,
    "values_sort": 464.6,
    "binary_insertion": 1185.9,
    "from_start": 744.9,
    "remember_last": 549.8
   },
   {
    "n": 100,
    "values_sort": 1675.4,
    "binary_insertion": 4620,
    "from_start": 5770.3,
    "remember_last": 3296.5
   },
   {
    "n": 300,
    "values_sort": 5549,
    "binary_insertion": 19038.9,
    "from_start": 45530.6,
    "remember_last": 22417.3
   },
   {
    "n": 1000,
    "values_sort": 19687,
    "binary_insertion": 112540.4,
    "from_start": 481784.9,
    "remember_last": 222280.6
   },
   {
    "n": 5000,
    "values_sort": 110590,
    "binary_insertion": 1907216.4,
    "from_start": 26257978.8,
    "remember_last": 21068340.4
   }
  ],
  "nearly": [
   {
    "n": 10,
    "values_sort": 178.9,
    "binary_insertion": 358.5,
    "from_start": 129.4,
    "remember_last": 97
   },
   {
    "n": 30,
    "values_sort": 416.6,
    "binary_insertion": 1041.1,
    "from_start": 958,
    "remember_last": 428.5
   },
   {
    "n": 100,
    "values_sort": 1466.8,
    "binary_insertion": 3251.6,
    "from_start": 10066.4,
    "remember_last": 2670.5
   },
   {
    "n": 300,
    "values_sort": 5094.9,
    "binary_insertion": 10553.9,
    "from_start": 86894,
    "remember_last": 18469
   },
   {
    "n": 1000,
    "values_sort": 18202.6,
    "binary_insertion": 39526.9,
    "from_start": 948870.5,
    "remember_last": 180324.7
   },
   {
    "n": 5000,
    "values_sort": 104695.7,
    "binary_insertion": 239952.5,
    "from_start": 33989813.6,
    "remember_last": 8093944
   }
  ],
  "reversed": [
   {
    "n": 10,
    "values_sort": 179.4,
    "binary_insertion": 376.7,
    "from_start": 37,
    "remember_last": 43
   },
   {
    "n": 30,
    "values_sort": 298.5,
    "binary_insertion": 1118.8,
    "from_start": 109.5,
    "remember_last": 131.9
   },
   {
    "n": 100,
    "values_sort": 769,
    "binary_insertion": 5036.5,
    "from_start": 323,
    "remember_last": 424.5
   },
   {
    "n": 300,
    "values_sort": 2323.3,
    "binary_insertion": 23930.8,
    "from_start": 988.9,
    "remember_last": 1059.3
   },
   {
    "n": 1000,
    "values_sort": 7013.4,
    "binary_insertion": 166071.1,
    "from_start": 3062.5,
    "remember_last": 3666.9
   },
   {
    "n": 5000,
    "values_sort": 35550.5,
    "binary_insertion": 3511280.8,
    "from_start": 15817.1,
    "remember_last": 16850.1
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Insertion sort",
     "sortiranje-umetanjem.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "&mut Option",
     "mut-option.html"
    ],
    [
     "Option::insert",
     "option-insert.html"
    ],
    [
     "partition_point",
     "partition-point.html"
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
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
