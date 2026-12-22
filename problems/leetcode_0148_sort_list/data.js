// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "use leetcode_types::ListNode;\n\npub fn sort_list(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Odseče prvih `count` čvorova sa početka `rest` i vrati ih.\n    fn cut(rest: &mut List, count: usize) -> List {\n        let mut slot = &mut *rest;\n        for _ in 0..count {\n            if slot.is_none() {\n                break;\n            }\n            slot = &mut slot.as_mut().unwrap().next;\n        }\n        let after = slot.take();\n        std::mem::replace(rest, after)\n    }\n\n    /// Spoji dve uređene liste na mesto `tail` i vrati mesto iza\n    /// poslednjeg čvora, gde ide sledeći spojeni par.\n    fn merge(mut tail: &mut List, mut a: List, mut b: List) -> &mut List {\n        // Dok obe imaju čvorova, porede se samo dva početka.\n        while let (Some(x), Some(y)) = (&a, &b) {\n            let from_a = x.val <= y.val;\n            let side = if from_a { &mut a } else { &mut b };\n            let mut node = side.take().unwrap();\n            *side = node.next.take();\n            tail = &mut tail.insert(node).next;\n        }\n        // Ostatak se prikači ceo, ali kraj mu treba naći za sledeći par.\n        *tail = a.or(b);\n        while tail.is_some() {\n            tail = &mut tail.as_mut().unwrap().next;\n        }\n        tail\n    }\n\n    let mut length = 0;\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        length += 1;\n        node = current.next.as_deref();\n    }\n\n    // Posle prolaza sa širinom `width` lista se sastoji od uređenih\n    // delova dužine 2 · width. Kad je širina bar n, deo je jedan.\n    let mut width = 1;\n    while width < length {\n        let mut rest = head.take();\n        let mut tail = &mut head;\n        while rest.is_some() {\n            let left = cut(&mut rest, width);\n            let right = cut(&mut rest, width);\n            tail = merge(tail, left, right);\n        }\n        width *= 2;\n    }\n    head\n}\n",
  "counter": "use leetcode_types::ListNode;\n\npub fn sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Dve uređene liste u jednu; jednaki iz `a` idu prvi.\n    fn merge(mut a: List, mut b: List) -> List {\n        let mut head = None;\n        let mut tail = &mut head;\n        // Dok obe imaju čvorova, porede se samo dva početka.\n        while let (Some(x), Some(y)) = (&a, &b) {\n            let from_a = x.val <= y.val;\n            let side = if from_a { &mut a } else { &mut b };\n            let mut node = side.take().unwrap();\n            *side = node.next.take();\n            tail = &mut tail.insert(node).next;\n        }\n        *tail = a.or(b);\n        head\n    }\n\n    // Na mestu i je uređena lista od tačno 2^i čvorova, ili ništa.\n    // Popunjena mesta su jedinice u binarnom zapisu broja viđenih čvorova.\n    const EMPTY: List = None;\n    let mut ranks = [EMPTY; 64];\n    // Koliko je mesta ikad bilo zauzeto, da se na kraju ne gleda svih 64.\n    let mut used = 0;\n    let mut rest = head;\n    while let Some(mut node) = rest {\n        rest = node.next.take();\n        let mut carry = Some(node);\n        // Kao sabiranje jedinice: dok je mesto zauzeto, dve liste iste\n        // dužine se spoje u duplo dužu i prenose se jedno mesto više.\n        let mut rank = 0;\n        while let Some(older) = ranks[rank].take() {\n            carry = merge(Some(older), carry);\n            rank += 1;\n        }\n        ranks[rank] = carry;\n        used = used.max(rank + 1);\n    }\n\n    // Na kraju se spoje sve koje su ostale, od kraćih ka dužim. Duža je\n    // starija, pa ide kao prva, da redosled jednakih ostane.\n    let mut sorted = None;\n    for slot in &mut ranks[..used] {\n        sorted = merge(slot.take(), sorted);\n    }\n    sorted\n}\n",
  "top_down": "use leetcode_types::ListNode;\n\npub fn sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    type List = Option<Box<ListNode>>;\n\n    /// Dve uređene liste u jednu, od istih čvorova.\n    fn merge(mut a: List, mut b: List) -> List {\n        let mut head = None;\n        let mut tail = &mut head;\n        // Dok obe imaju čvorova, porede se samo dva početka.\n        while let (Some(x), Some(y)) = (&a, &b) {\n            let from_a = x.val <= y.val;\n            // Manji početak se otkači i ide na kraj rezultata. Kod\n            // jednakih ide onaj iz a, pa redosled jednakih ostaje.\n            let side = if from_a { &mut a } else { &mut b };\n            let mut node = side.take().unwrap();\n            *side = node.next.take();\n            tail = &mut tail.insert(node).next;\n        }\n        // Ostatak one koja nije prazna je već uređen i ide ceo.\n        *tail = a.or(b);\n        head\n    }\n\n    /// Skine prvih `count` čvorova sa početka `rest` i vrati ih uređene.\n    fn sort(rest: &mut List, count: usize) -> List {\n        if count == 1 {\n            // Jedan čvor je već uređen: samo se otkači.\n            let mut node = rest.take().unwrap();\n            *rest = node.next.take();\n            return Some(node);\n        }\n        // Leva polovina se skine prva, pa desna nastavlja tamo gde je\n        // leva stala. Seći ne treba: lista se troši redom sa početka.\n        let left = sort(rest, count / 2);\n        let right = sort(rest, count - count / 2);\n        merge(left, right)\n    }\n\n    // Dužina se broji jednom; dalje se polovi samo broj.\n    let mut length = 0;\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        length += 1;\n        node = current.next.as_deref();\n    }\n    if length == 0 {\n        return None;\n    }\n    let mut rest = head;\n    sort(&mut rest, length)\n}\n",
  "values_sort": "use leetcode_types::ListNode;\n\npub fn sort_list(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n    // Prvi prolaz samo čita: vrednosti redom u niz.\n    let mut values = Vec::new();\n    let mut node = head.as_deref();\n    while let Some(current) = node {\n        values.push(current.val);\n        node = current.next.as_deref();\n    }\n\n    // Brojevi u nizu se sortiraju bez ijedne veze.\n    values.sort_unstable();\n\n    // Drugi prolaz piše: čvorovi i veze ostaju gde su, menjaju se brojevi.\n    let mut node = head.as_deref_mut();\n    for value in values {\n        let current = node.unwrap();\n        current.val = value;\n        node = current.next.as_deref_mut();\n    }\n    head\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "values_sort": 230.9,
    "top_down": 265.7,
    "bottom_up": 428.8,
    "counter": 577.5
   },
   {
    "n": 100,
    "values_sort": 1742.2,
    "top_down": 4608.3,
    "bottom_up": 7849.3,
    "counter": 7415.2
   },
   {
    "n": 1000,
    "values_sort": 19762.8,
    "top_down": 63498.1,
    "bottom_up": 113701.1,
    "counter": 106627.5
   },
   {
    "n": 3000,
    "values_sort": 64032.5,
    "top_down": 230109.1,
    "bottom_up": 440238,
    "counter": 374211.3
   },
   {
    "n": 10000,
    "values_sort": 237646.6,
    "top_down": 944638.7,
    "bottom_up": 1932996,
    "counter": 1498511.3
   },
   {
    "n": 50000,
    "values_sort": 1268605,
    "top_down": 6667631,
    "bottom_up": 13164440,
    "counter": 9526375
   }
  ],
  "nearly": [
   {
    "n": 10,
    "values_sort": 180.2,
    "top_down": 215.3,
    "bottom_up": 331.6,
    "counter": 496
   },
   {
    "n": 100,
    "values_sort": 1486.5,
    "top_down": 3263.7,
    "bottom_up": 4874.4,
    "counter": 4372.6
   },
   {
    "n": 1000,
    "values_sort": 18432.1,
    "top_down": 41825.6,
    "bottom_up": 60669.2,
    "counter": 48089.2
   },
   {
    "n": 3000,
    "values_sort": 60846.7,
    "top_down": 139450.3,
    "bottom_up": 244026.8,
    "counter": 161784.4
   },
   {
    "n": 10000,
    "values_sort": 229894.6,
    "top_down": 523163.2,
    "bottom_up": 1007609.3,
    "counter": 612322.9
   },
   {
    "n": 50000,
    "values_sort": 1242328.5,
    "top_down": 2989724,
    "bottom_up": 5830554,
    "counter": 3421951
   }
  ],
  "reversed": [
   {
    "n": 10,
    "values_sort": 184.3,
    "top_down": 181.8,
    "bottom_up": 274.2,
    "counter": 441.5
   },
   {
    "n": 100,
    "values_sort": 789.8,
    "top_down": 2793,
    "bottom_up": 4284.6,
    "counter": 3745
   },
   {
    "n": 1000,
    "values_sort": 6949.9,
    "top_down": 36541.3,
    "bottom_up": 58781,
    "counter": 47459.2
   },
   {
    "n": 3000,
    "values_sort": 21307.6,
    "top_down": 124946,
    "bottom_up": 217668,
    "counter": 154843.1
   },
   {
    "n": 10000,
    "values_sort": 79691.9,
    "top_down": 457872.8,
    "bottom_up": 918891.8,
    "counter": 571879
   },
   {
    "n": 50000,
    "values_sort": 355678.5,
    "top_down": 2653525,
    "bottom_up": 5317735,
    "counter": 3273056.5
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
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
    [
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Merge sort",
     "sortiranje-spajanjem.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "const",
     "const.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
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
