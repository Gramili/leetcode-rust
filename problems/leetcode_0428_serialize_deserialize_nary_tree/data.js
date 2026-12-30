// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "child_count": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {\n        // I vrednost i broj dece su do 10.000, a svaki takav broj je znak.\n        fn sign(number: usize) -> char {\n            char::from_u32(number as u32).expect(\"broj do 10.000\")\n        }\n\n        let mut out = String::new();\n        let mut stack = Vec::from_iter(root);\n        while let Some(node) = stack.pop() {\n            let node = node.borrow();\n            out.push(sign(node.val as usize));\n            out.push(sign(node.children.len()));\n            // Obrnuto na stek, da bi prvo dete prvo izašlo.\n            stack.extend(node.children.iter().rev().cloned());\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {\n        // Gotova podstabla koja još nemaju roditelja.\n        let mut done = Vec::new();\n        let mut signs = data.chars().rev().map(u32::from);\n        // Otpozadi broj dece dolazi pre vrednosti.\n        while let Some(count) = signs.next() {\n            let val = signs.next()? as i32;\n            // Poslednjih `count` su njegova deca, a prvo dete je na vrhu.\n            let from = done.len() - count as usize;\n            let children = done.drain(from..).rev().collect();\n            done.push(Rc::new(RefCell::new(NaryNode { val, children })));\n        }\n        // Prvi u poruci je bio koren, pa je on ostao poslednji.\n        done.pop()\n    }\n}\n",
  "end_marker": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {\n        fn put(node: &Rc<RefCell<NaryNode>>, out: &mut String) {\n            let node = node.borrow();\n            // Upis pravo u tekst; u String uvek uspeva.\n            write!(out, \"{},\", node.val).unwrap();\n            for child in &node.children {\n                put(child, out);\n            }\n            // Bez ovoga bi čitač i sledećeg brata uzeo za dete.\n            out.push_str(\"#,\");\n        }\n\n        let mut out = String::new();\n        // Prazno stablo je prazan tekst.\n        if let Some(root) = &root {\n            put(root, &mut out);\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {\n        type Parts<'a, 'b> = &'a mut std::str::Split<'b, char>;\n\n        // Svi pozivi troše isti iterator, pa svaki nastavlja tamo gde je\n        // prethodni stao.\n        fn read(parts: Parts) -> Option<Rc<RefCell<NaryNode>>> {\n            // Taraba nije broj, pa parse ne uspe, a upitnik vrati None.\n            let val = parts.next()?.parse().ok()?;\n            let mut node = NaryNode::new(val);\n            // Dece ima dok čitanje ne naiđe na tarabu ovog čvora.\n            while let Some(child) = read(parts) {\n                node.children.push(child);\n            }\n            Some(Rc::new(RefCell::new(node)))\n        }\n\n        read(&mut data.split(','))\n    }\n}\n",
  "levels": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::collections::VecDeque;\nuse std::fmt::Write;\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {\n        let mut out = String::new();\n        let Some(root) = root else {\n            return out;\n        };\n        write!(out, \"{},\", root.borrow().val).unwrap();\n        // Čvorovi koji su već zapisani, a njihova deca još nisu.\n        let mut waiting = VecDeque::from([root]);\n        while let Some(node) = waiting.pop_front() {\n            for child in &node.borrow().children {\n                write!(out, \"{},\", child.borrow().val).unwrap();\n                waiting.push_back(Rc::clone(child));\n            }\n            // Kraj grupe se piše i kad je ona prazna.\n            out.push_str(\"#,\");\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {\n        fn node(part: &str) -> Option<Rc<RefCell<NaryNode>>> {\n            let val = part.parse().ok()?;\n            Some(Rc::new(RefCell::new(NaryNode::new(val))))\n        }\n\n        let mut parts = data.split(',');\n        let root = node(parts.next()?)?;\n        // Čvorovi čija deca još nisu pročitana, istim redom kao u poruci.\n        let mut waiting = VecDeque::from([Rc::clone(&root)]);\n        while let Some(parent) = waiting.pop_front() {\n            let mut parent = parent.borrow_mut();\n            // Sve do tarabe su deca baš ovog čvora.\n            while let Some(child) = parts.next().and_then(node) {\n                waiting.push_back(Rc::clone(&child));\n                parent.children.push(child);\n            }\n        }\n        Some(root)\n    }\n}\n",
  "two_links": "use leetcode_types::NaryNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\nconst HAS_CHILD: u32 = 2;\nconst HAS_NEXT: u32 = 1;\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {\n        let mut out = String::new();\n        // Uz čvor stoji bit za brata; koren nema brata.\n        let mut stack = Vec::from_iter(root.map(|root| (root, 0)));\n        while let Some((node, next)) = stack.pop() {\n            let node = node.borrow();\n            let child = u32::from(!node.children.is_empty()) * HAS_CHILD;\n            // Najviše 10.000 * 4 + 3 = 40.003, i svaki takav broj je znak.\n            let code = node.val as u32 * 4 + child + next;\n            out.push(char::from_u32(code).expect(\"vrednost do 10.000\"));\n            // Obrnuto na stek; samo poslednje dete nema sledećeg brata.\n            let mut next = 0;\n            for child in node.children.iter().rev() {\n                stack.push((Rc::clone(child), next));\n                next = HAS_NEXT;\n            }\n        }\n        out\n    }\n\n    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {\n        let mut root = None;\n        // Čvorovi kojima deca tek stižu; poslednji je najdublji.\n        let mut open: Vec<Rc<RefCell<NaryNode>>> = Vec::new();\n        for code in data.chars().map(u32::from) {\n            let node = Rc::new(RefCell::new(NaryNode::new((code / 4) as i32)));\n            match open.last() {\n                Some(up) => up.borrow_mut().children.push(Rc::clone(&node)),\n                None => root = Some(Rc::clone(&node)),\n            }\n            if code & HAS_NEXT == 0 {\n                // Poslednje dete: roditelj je dobio sve što mu pripada.\n                open.pop();\n            }\n            if code & HAS_CHILD != 0 {\n                open.push(node);\n            }\n        }\n        root\n    }\n}\n"
 },
 "bench": {
  "both": [
   {
    "n": 10,
    "end_marker": 2039.9,
    "levels": 2096.5,
    "child_count": 1465.9,
    "two_links": 1175.1
   },
   {
    "n": 100,
    "end_marker": 17566.8,
    "levels": 17240.4,
    "child_count": 11131.1,
    "two_links": 10077.1
   },
   {
    "n": 1000,
    "end_marker": 194782.9,
    "levels": 159768.5,
    "child_count": 100036.8,
    "two_links": 90291
   },
   {
    "n": 10000,
    "end_marker": 1900371.4,
    "levels": 1846694.2,
    "child_count": 1120171.1,
    "two_links": 993415.3
   }
  ],
  "write": [
   {
    "n": 10,
    "end_marker": 696.1,
    "levels": 941,
    "child_count": 615.3,
    "two_links": 471.7
   },
   {
    "n": 100,
    "end_marker": 5337.1,
    "levels": 6292.1,
    "child_count": 2830.5,
    "two_links": 2849.5
   },
   {
    "n": 1000,
    "end_marker": 53578.7,
    "levels": 56653.2,
    "child_count": 22536.2,
    "two_links": 21608.1
   },
   {
    "n": 10000,
    "end_marker": 631990.6,
    "levels": 743395.9,
    "child_count": 306832.5,
    "two_links": 263366.9
   }
  ],
  "read": [
   {
    "n": 10,
    "end_marker": 1223.7,
    "levels": 1192.8,
    "child_count": 955.4,
    "two_links": 814.4
   },
   {
    "n": 100,
    "end_marker": 12342.5,
    "levels": 13631.6,
    "child_count": 8903.3,
    "two_links": 9759.2
   },
   {
    "n": 1000,
    "end_marker": 109089.3,
    "levels": 127599.7,
    "child_count": 98485,
    "two_links": 96923.9
   },
   {
    "n": 10000,
    "end_marker": 1082067.5,
    "levels": 1203529.6,
    "child_count": 792610.6,
    "two_links": 697302.9
   }
  ],
  "deep": [
   {
    "n": 10,
    "end_marker": 2460.6,
    "levels": 2187.5,
    "child_count": 1287.8,
    "two_links": 1083.5
   },
   {
    "n": 100,
    "end_marker": 20702.8,
    "levels": 19596.5,
    "child_count": 12945.2,
    "two_links": 13063.4
   },
   {
    "n": 1000,
    "end_marker": 211843.7,
    "levels": 200754.8,
    "child_count": 126822.1,
    "two_links": 135208.6
   },
   {
    "n": 10000,
    "end_marker": 1714365.4,
    "levels": 1827181.4,
    "child_count": 1007850.9,
    "two_links": 954229.3
   }
  ],
  "wide": [
   {
    "n": 10,
    "end_marker": 1793.2,
    "levels": 2157,
    "child_count": 1226.5,
    "two_links": 1196.5
   },
   {
    "n": 100,
    "end_marker": 14996.6,
    "levels": 15961.9,
    "child_count": 10424,
    "two_links": 9315.9
   },
   {
    "n": 1000,
    "end_marker": 136973.3,
    "levels": 136326,
    "child_count": 90069.5,
    "two_links": 78052.3
   },
   {
    "n": 10000,
    "end_marker": 1422415.2,
    "levels": 1233797.2,
    "child_count": 779935.1,
    "two_links": 646572.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "N-ary tree",
     "stablo-sa-vise-dece.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Length prefix",
     "prefiks-duzine.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Serialization",
     "serijalizacija.html"
    ],
    [
     "Tree traversal",
     "obilazak-stabla.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "N-ary tree",
     "stablo-sa-vise-dece.html"
    ],
    [
     "Stack",
     "stek.html"
    ],
    [
     "String",
     "string.html"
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
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
