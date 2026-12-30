// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "next_allowed": "use std::collections::HashMap;\n\n#[derive(Default)]\npub struct Logger {\n    // Poruka i prva sekunda u kojoj sme ponovo da se ispiše.\n    next_allowed: HashMap<String, i32>,\n}\n\nimpl Logger {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {\n        // Nova poruka dobija 0, pa je uvek slobodna.\n        let allowed_from = self.next_allowed.entry(message).or_default();\n        if timestamp < *allowed_from {\n            // Odbijena poruka ne pomera zabranu.\n            return false;\n        }\n        *allowed_from = timestamp + 10;\n        true\n    }\n}\n",
  "queue_window": "use std::collections::{HashSet, VecDeque};\nuse std::rc::Rc;\n\n#[derive(Default)]\npub struct Logger {\n    // Ispisane poruke po vremenu, najstarija napred.\n    order: VecDeque<(i32, Rc<str>)>,\n    // Iste te poruke, za brzo pitanje. Rc: tekst postoji samo jednom.\n    recent: HashSet<Rc<str>>,\n}\n\nimpl Logger {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {\n        // Prvo čišćenje: kome je prošlo deset sekundi, taj izlazi.\n        while let Some((time, _)) = self.order.front() {\n            if timestamp - time < 10 {\n                break;\n            }\n            if let Some((_, old)) = self.order.pop_front() {\n                self.recent.remove(&old);\n            }\n        }\n        // Ko je još u skupu, ispisan je pre manje od deset sekundi.\n        if self.recent.contains(message.as_str()) {\n            return false;\n        }\n        let message: Rc<str> = message.into();\n        self.order.push_back((timestamp, Rc::clone(&message)));\n        self.recent.insert(message);\n        true\n    }\n}\n",
  "scan_log": "#[derive(Default)]\npub struct Logger {\n    // Samo ispisane poruke, sa vremenom ispisa. Vremena ne opadaju.\n    printed: Vec<(i32, String)>,\n}\n\nimpl Logger {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {\n        // Od kraja ka početku. Prva prestarela prekida prolaz, jer su sve\n        // pre nje još starije.\n        let blocked = self\n            .printed\n            .iter()\n            .rev()\n            .take_while(|(time, _)| timestamp - time < 10)\n            .any(|(_, text)| *text == message);\n        if !blocked {\n            self.printed.push((timestamp, message));\n        }\n        !blocked\n    }\n}\n",
  "two_maps": "use std::collections::HashMap;\nuse std::collections::hash_map::Entry;\n\n#[derive(Default)]\npub struct Logger {\n    // Prva sekunda tekućeg razdoblja.\n    start: i32,\n    // Poruka i vreme ispisa, za tekuće i za prethodno razdoblje.\n    current: HashMap<String, i32>,\n    previous: HashMap<String, i32>,\n}\n\nimpl Logger {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {\n        if timestamp - self.start >= 10 {\n            // Tekuća postaje prošla, a prošla se isprazni i ide u upotrebu.\n            std::mem::swap(&mut self.current, &mut self.previous);\n            self.current.clear();\n            // Posle duge tišine je i prošla prestarela.\n            if timestamp - self.start >= 20 {\n                self.previous.clear();\n            }\n            self.start = timestamp;\n        }\n        // Svaki ispis iz tekućeg razdoblja je mlađi od deset sekundi.\n        let Entry::Vacant(place) = self.current.entry(message) else {\n            return false;\n        };\n        // Onaj iz prošlog možda jeste, a možda i nije: gleda se vreme.\n        let before = self.previous.get(place.key());\n        if before.is_some_and(|time| timestamp - time < 10) {\n            return false;\n        }\n        place.insert(timestamp);\n        true\n    }\n}\n"
 },
 "bench": {
  "repeat": [
   {
    "n": 1,
    "scan_log": 38,
    "next_allowed": 62.2,
    "queue_window": 144.9,
    "two_maps": 105.5
   },
   {
    "n": 10,
    "scan_log": 63.8,
    "next_allowed": 62.5,
    "queue_window": 168.2,
    "two_maps": 112.3
   },
   {
    "n": 100,
    "scan_log": 203.9,
    "next_allowed": 67.2,
    "queue_window": 132.7,
    "two_maps": 111.2
   },
   {
    "n": 1000,
    "scan_log": 235.5,
    "next_allowed": 63.1,
    "queue_window": 74.9,
    "two_maps": 84.9
   },
   {
    "n": 10000,
    "scan_log": 248.9,
    "next_allowed": 61.6,
    "queue_window": 60.7,
    "two_maps": 67.2
   }
  ],
  "unique": [
   {
    "n": 1,
    "scan_log": 37.9,
    "next_allowed": 188.5,
    "queue_window": 142.1,
    "two_maps": 111.8
   },
   {
    "n": 10,
    "scan_log": 67.6,
    "next_allowed": 190.4,
    "queue_window": 175.8,
    "two_maps": 115.7
   },
   {
    "n": 100,
    "scan_log": 370.4,
    "next_allowed": 188.5,
    "queue_window": 196.1,
    "two_maps": 116.9
   },
   {
    "n": 1000,
    "scan_log": 3193,
    "next_allowed": 188.5,
    "queue_window": 203.4,
    "two_maps": 128.2
   },
   {
    "n": 10000,
    "scan_log": 17557.4,
    "next_allowed": 188.1,
    "queue_window": 273.9,
    "two_maps": 208.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Queue",
     "red.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Vec",
     "vec.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "entry",
     "entry.html"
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
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
