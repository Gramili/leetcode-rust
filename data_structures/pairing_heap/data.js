// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub struct Binary<T> {\n    /// `Reverse` okreće poređenje, pa je na vrhu najmanji.\n    items: BinaryHeap<Reverse<T>>,\n}\n\nimpl<T: Ord> Binary<T> {\n    pub fn new() -> Self {\n        Self {\n            items: BinaryHeap::new(),\n        }\n    }\n\n    pub fn push(&mut self, item: T) {\n        self.items.push(Reverse(item));\n    }\n\n    pub fn peek(&self) -> Option<&T> {\n        self.items.peek().map(|Reverse(item)| item)\n    }\n\n    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.\n    pub fn append(&mut self, other: &mut Self) {\n        // Mesta u nizu imaju značenje, pa svaki pridošli mora na svoje.\n        self.items.append(&mut other.items);\n    }\n\n    /// Izvadi najmanji.\n    pub fn pop(&mut self) -> Option<T> {\n        self.items.pop().map(|Reverse(item)| item)\n    }\n}\n\nimpl<T: Ord> Default for Binary<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "leftist": "type Link<T> = Option<Box<Node<T>>>;\n\nstruct Node<T> {\n    item: T,\n    /// Broj čvorova na desnoj ivici, zajedno sa ovim.\n    rank: u32,\n    left: Link<T>,\n    right: Link<T>,\n}\n\npub struct LeftistHeap<T> {\n    root: Link<T>,\n}\n\nimpl<T: Ord> LeftistHeap<T> {\n    pub fn new() -> Self {\n        Self { root: None }\n    }\n\n    pub fn peek(&self) -> Option<&T> {\n        self.root.as_ref().map(|node| &node.item)\n    }\n\n    /// Nov element je gomila od jednog čvora, i spoji se kao i svaka druga.\n    pub fn push(&mut self, item: T) {\n        let single = Box::new(Node {\n            item,\n            rank: 1,\n            left: None,\n            right: None,\n        });\n        self.root = Self::merge(self.root.take(), Some(single));\n    }\n\n    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.\n    pub fn append(&mut self, other: &mut Self) {\n        self.root = Self::merge(self.root.take(), other.root.take());\n    }\n\n    /// Izvadi najmanji: ostanu dva deteta, i ona se spoje.\n    pub fn pop(&mut self) -> Option<T> {\n        let node = *self.root.take()?;\n        self.root = Self::merge(node.left, node.right);\n        Some(node.item)\n    }\n\n    fn rank(link: &Link<T>) -> u32 {\n        link.as_ref().map_or(0, |node| node.rank)\n    }\n\n    /// Rekurzija je duboka najviše koliko su obe desne ivice zajedno.\n    fn merge(a: Link<T>, b: Link<T>) -> Link<T> {\n        let (mut top, low) = match (a, b) {\n            (Some(a), Some(b)) if b.item < a.item => (b, a),\n            (Some(a), Some(b)) => (a, b),\n            (a, b) => return a.or(b),\n        };\n        // Manji ostaje gore, a drugi se spaja sa njegovom desnom stranom.\n        top.right = Self::merge(top.right.take(), Some(low));\n        // Kraća ivica mora da bude desna, jer se samo njom silazi.\n        if Self::rank(&top.left) < Self::rank(&top.right) {\n            std::mem::swap(&mut top.left, &mut top.right);\n        }\n        top.rank = Self::rank(&top.right) + 1;\n        Some(top)\n    }\n}\n\nimpl<T: Ord> Default for LeftistHeap<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T> Drop for LeftistHeap<T> {\n    /// Leva strana sme da bude duboka koliko ima elemenata, pa se čvorovi\n    /// oslobađaju u petlji, a ne rekurzivno.\n    fn drop(&mut self) {\n        let mut next = self.root.take();\n        while let Some(mut node) = next {\n            next = match node.left.take() {\n                // Levo dete dolazi gore, a čvor mu postaje desno.\n                Some(mut left) => {\n                    node.left = left.right.take();\n                    left.right = Some(node);\n                    Some(left)\n                }\n                // Levo nema nikog: čvor se oslobađa, ide se desno.\n                None => node.right.take(),\n            };\n        }\n    }\n}\n",
  "pairing": "type Tree<T> = Box<Node<T>>;\ntype Link<T> = Option<Tree<T>>;\n\nstruct Node<T> {\n    item: T,\n    /// Prvo dete. Nijedno dete nije manje od svog roditelja.\n    child: Link<T>,\n    /// Sledeći brat, u spisku dece istog roditelja.\n    next: Link<T>,\n}\n\npub struct PairingHeap<T> {\n    root: Link<T>,\n}\n\nimpl<T: Ord> PairingHeap<T> {\n    pub fn new() -> Self {\n        Self { root: None }\n    }\n\n    pub fn peek(&self) -> Option<&T> {\n        self.root.as_ref().map(|node| &node.item)\n    }\n\n    pub fn push(&mut self, item: T) {\n        let single = Box::new(Node {\n            item,\n            child: None,\n            next: None,\n        });\n        self.root = Some(match self.root.take() {\n            Some(root) => Self::link(root, single),\n            None => single,\n        });\n    }\n\n    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.\n    pub fn append(&mut self, other: &mut Self) {\n        self.root = match (self.root.take(), other.root.take()) {\n            (Some(a), Some(b)) => Some(Self::link(a, b)),\n            // Bar jedan je prazan, pa nema šta da se poredi.\n            (a, b) => a.or(b),\n        };\n    }\n\n    /// Jedino mesto na kom se porede dva elementa. Veći koren postaje prvo\n    /// dete manjeg, zajedno sa svime ispod sebe.\n    fn link(a: Tree<T>, b: Tree<T>) -> Tree<T> {\n        let (mut top, mut low) = (a, b);\n        if low.item < top.item {\n            std::mem::swap(&mut top, &mut low);\n        }\n        low.next = top.child.take();\n        top.child = Some(low);\n        top\n    }\n\n    /// Izvadi najmanji: deca ostanu bez roditelja i opet se spoje u jedno.\n    pub fn pop(&mut self) -> Option<T> {\n        let root = *self.root.take()?;\n        let mut rest = root.child;\n        // Prvi prolaz, sleva nadesno: spajaju se po dva susedna. Gotov par\n        // ide na početak spiska, pa je na kraju prvi baš poslednji par.\n        let mut pairs: Link<T> = None;\n        while let Some(mut a) = rest {\n            rest = a.next.take();\n            if let Some(mut b) = rest.take() {\n                rest = b.next.take();\n                a = Self::link(a, b);\n            }\n            a.next = pairs;\n            pairs = Some(a);\n        }\n        // Drugi prolaz, od poslednjeg para ka prvom: sve u jedno stablo.\n        while let Some(mut pair) = pairs {\n            pairs = pair.next.take();\n            self.root = Some(match self.root.take() {\n                Some(done) => Self::link(pair, done),\n                None => pair,\n            });\n        }\n        Some(root.item)\n    }\n}\n\nimpl<T: Ord> Default for PairingHeap<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T> Drop for PairingHeap<T> {\n    /// Stablo sme da bude duboko koliko ima elemenata, pa se čvorovi\n    /// oslobađaju u petlji, a ne rekurzivno.\n    fn drop(&mut self) {\n        let mut next = self.root.take();\n        while let Some(mut node) = next {\n            next = match node.child.take() {\n                // Dete se izvuče ispred roditelja, i oslobodi pre njega.\n                Some(mut child) => {\n                    node.child = child.next.take();\n                    child.next = Some(node);\n                    Some(child)\n                }\n                // Dece više nema: čvor se oslobađa, a ide se na brata.\n                None => node.next.take(),\n            };\n        }\n    }\n}\n"
 },
 "bench": {
  "spajanje": [
   {
    "n": 100,
    "binary": 947.5,
    "leftist": 870.8,
    "pairing": 526
   },
   {
    "n": 1000,
    "binary": 7587.6,
    "leftist": 2073.8,
    "pairing": 1130.8
   },
   {
    "n": 10000,
    "binary": 77528.1,
    "leftist": 3676.5,
    "pairing": 1711
   },
   {
    "n": 100000,
    "binary": 702122.7,
    "leftist": 6894.8,
    "pairing": 3335.9
   },
   {
    "n": 1000000,
    "binary": 6623303.8,
    "leftist": 9093,
    "pairing": 4274.2
   }
  ],
  "skupljanje": [
   {
    "n": 100,
    "binary": 19.1,
    "leftist": 24.2,
    "pairing": 18.3
   },
   {
    "n": 1000,
    "binary": 32.9,
    "leftist": 11,
    "pairing": 3.9
   },
   {
    "n": 10000,
    "binary": 50.4,
    "leftist": 10,
    "pairing": 2.4
   },
   {
    "n": 100000,
    "binary": 66.6,
    "leftist": 14.4,
    "pairing": 2.1
   },
   {
    "n": 1000000,
    "binary": 79.9,
    "leftist": 23.9,
    "pairing": 3.1
   }
  ],
  "red": [
   {
    "n": 100,
    "binary": 30.2,
    "leftist": 136.3,
    "pairing": 98.7
   },
   {
    "n": 1000,
    "binary": 39,
    "leftist": 227.5,
    "pairing": 152.6
   },
   {
    "n": 10000,
    "binary": 58.1,
    "leftist": 362.8,
    "pairing": 219.3
   },
   {
    "n": 100000,
    "binary": 110.7,
    "leftist": 618.5,
    "pairing": 376.7
   },
   {
    "n": 1000000,
    "binary": 186.2,
    "leftist": 1532.7,
    "pairing": 961.8
   }
  ],
  "sve": [
   {
    "n": 100,
    "binary": 34.8,
    "leftist": 127.8,
    "pairing": 95.3
   },
   {
    "n": 1000,
    "binary": 40.7,
    "leftist": 198.7,
    "pairing": 128.7
   },
   {
    "n": 10000,
    "binary": 56.9,
    "leftist": 316.1,
    "pairing": 197
   },
   {
    "n": 100000,
    "binary": 92.4,
    "leftist": 543.2,
    "pairing": 332.1
   },
   {
    "n": 1000000,
    "binary": 152.3,
    "leftist": 1131.4,
    "pairing": 692.3
   }
  ],
  "memorija": [
   {
    "n": 100,
    "binary": 10.2,
    "leftist": 32,
    "pairing": 24
   },
   {
    "n": 1000,
    "binary": 8.2,
    "leftist": 32,
    "pairing": 24
   },
   {
    "n": 10000,
    "binary": 13.1,
    "leftist": 32,
    "pairing": 24
   },
   {
    "n": 100000,
    "binary": 10.5,
    "leftist": 32,
    "pairing": 24
   },
   {
    "n": 1000000,
    "binary": 8.4,
    "leftist": 32,
    "pairing": 24
   }
  ]
 },
 "concepts": []
};
