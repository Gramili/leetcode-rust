// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "ring": "/// Red u krugu: posle poslednjeg mesta dolazi nulto.\npub struct Queue<T> {\n    slots: Vec<Option<T>>,\n    /// Mesto najstarijeg elementa.\n    head: usize,\n    len: usize,\n}\n\nimpl<T> Queue<T> {\n    pub fn new() -> Queue<T> {\n        // Broj mesta je uvek stepen dvojke, zbog maske.\n        let slots = (0..4).map(|_| None).collect();\n        Queue {\n            slots,\n            head: 0,\n            len: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    pub fn push(&mut self, item: T) {\n        if self.len == self.slots.len() {\n            self.grow();\n        }\n        let mask = self.slots.len() - 1;\n        // Prvo slobodno mesto je iza poslednjeg, ukrug.\n        self.slots[(self.head + self.len) & mask] = Some(item);\n        self.len += 1;\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        // Iz praznog reda izlazi None, i ništa se ne pomera.\n        let item = self.slots[self.head].take()?;\n        self.head = (self.head + 1) & (self.slots.len() - 1);\n        self.len -= 1;\n        Some(item)\n    }\n\n    /// Dvaput veći krug, u kome najstariji opet dolazi na mesto 0.\n    fn grow(&mut self) {\n        self.slots.rotate_left(self.head);\n        self.head = 0;\n        let size = self.slots.len() * 2;\n        self.slots.resize_with(size, || None);\n    }\n}\n\nimpl<T> Default for Queue<T> {\n    fn default() -> Queue<T> {\n        Queue::new()\n    }\n}\n",
  "shifting": "/// Red u običnom nizu: prvi je uvek na mestu 0.\npub struct Queue<T> {\n    items: Vec<T>,\n}\n\nimpl<T> Queue<T> {\n    pub fn new() -> Queue<T> {\n        Queue { items: Vec::new() }\n    }\n\n    pub fn len(&self) -> usize {\n        self.items.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.items.is_empty()\n    }\n\n    pub fn push(&mut self, item: T) {\n        self.items.push(item);\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        if self.items.is_empty() {\n            return None;\n        }\n        // Svi iza prvog se pomeraju za jedno mesto ulevo.\n        Some(self.items.remove(0))\n    }\n}\n\nimpl<T> Default for Queue<T> {\n    fn default() -> Queue<T> {\n        Queue::new()\n    }\n}\n",
  "two_stacks": "/// Red od dva steka: u jedan se stavlja, iz drugog se uzima.\npub struct Queue<T> {\n    inbox: Vec<T>,\n    outbox: Vec<T>,\n}\n\nimpl<T> Queue<T> {\n    pub fn new() -> Queue<T> {\n        Queue {\n            inbox: Vec::new(),\n            outbox: Vec::new(),\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.inbox.len() + self.outbox.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len() == 0\n    }\n\n    pub fn push(&mut self, item: T) {\n        self.inbox.push(item);\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        if self.outbox.is_empty() {\n            // Presipanje okrene redosled: najstariji dođe na vrh.\n            while let Some(item) = self.inbox.pop() {\n                self.outbox.push(item);\n            }\n        }\n        self.outbox.pop()\n    }\n}\n\nimpl<T> Default for Queue<T> {\n    fn default() -> Queue<T> {\n        Queue::new()\n    }\n}\n"
 },
 "bench": {
  "stalno": [
   {
    "n": 10,
    "shifting": 9078.6,
    "two_stacks": 4061.5,
    "ring": 4327.4,
    "modulo": 11608.2,
    "std": 4427.4
   },
   {
    "n": 100,
    "shifting": 31573.8,
    "two_stacks": 4514.9,
    "ring": 4411.2,
    "modulo": 11622.3,
    "std": 6262.4
   },
   {
    "n": 1000,
    "shifting": 249845,
    "two_stacks": 4763.8,
    "ring": 4975.3,
    "modulo": 11966.4,
    "std": 5312.9
   },
   {
    "n": 10000,
    "shifting": 2920567.2,
    "two_stacks": 4617.1,
    "ring": 4706.7,
    "modulo": 11455,
    "std": 4709.2
   },
   {
    "n": 100000,
    "shifting": 44144375,
    "two_stacks": 4606.2,
    "ring": 4660.8,
    "modulo": 11615.1,
    "std": 4864.4
   },
   {
    "n": 1000000,
    "shifting": 466054962,
    "two_stacks": 4946.2,
    "ring": 5143.6,
    "modulo": 11971.4,
    "std": 4773.1
   }
  ],
  "talas": [
   {
    "n": 10,
    "shifting": 16035.9,
    "two_stacks": 27041.3,
    "ring": 14442.2,
    "modulo": 8266.1,
    "std": 14763.4
   },
   {
    "n": 100,
    "shifting": 26080.4,
    "two_stacks": 9419.8,
    "ring": 7598,
    "modulo": 6806.7,
    "std": 6157.7
   },
   {
    "n": 1000,
    "shifting": 124898.5,
    "two_stacks": 5817.9,
    "ring": 4002.1,
    "modulo": 6369.2,
    "std": 4751.7
   },
   {
    "n": 10000,
    "shifting": 1420634.8,
    "two_stacks": 5698.2,
    "ring": 4474.1,
    "modulo": 6533.3,
    "std": 4476.3
   },
   {
    "n": 100000,
    "shifting": 20069392.5,
    "two_stacks": 10606.1,
    "ring": 5006.3,
    "modulo": 6770.4,
    "std": 4465.3
   },
   {
    "n": 1000000,
    "shifting": null,
    "two_stacks": 10040.9,
    "ring": 6756.4,
    "modulo": 8386.3,
    "std": 4479.9
   }
  ],
  "zastoj": [
   {
    "n": 10,
    "shifting": 19.4,
    "two_stacks": 185.2,
    "ring": 25.1,
    "modulo": 26.1,
    "std": 18.1
   },
   {
    "n": 100,
    "shifting": 161.7,
    "two_stacks": 1004,
    "ring": 25.8,
    "modulo": 29.4,
    "std": 19.9
   },
   {
    "n": 1000,
    "shifting": 1185.6,
    "two_stacks": 6467.7,
    "ring": 36.3,
    "modulo": 40.6,
    "std": 31.6
   },
   {
    "n": 10000,
    "shifting": 11152.8,
    "two_stacks": 57681.5,
    "ring": 60.3,
    "modulo": 67.3,
    "std": 56.2
   },
   {
    "n": 100000,
    "shifting": 110021.9,
    "two_stacks": 545544.8,
    "ring": 88.7,
    "modulo": 84.5,
    "std": 69.8
   }
  ]
 },
 "concepts": []
};
