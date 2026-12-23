// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "changes": "pub struct History<T> {\n    base: Vec<T>,\n    /// Mesto i nova vrednost, redom kako su izmene stizale.\n    changes: Vec<(usize, T)>,\n    len: usize,\n    /// Za svaku verziju: koliko je tada bilo izmena i elemenata.\n    saved: Vec<(usize, usize)>,\n}\n\nimpl<T: Clone> History<T> {\n    pub fn new(items: Vec<T>) -> Self {\n        Self {\n            len: items.len(),\n            base: items,\n            changes: Vec::new(),\n            saved: Vec::new(),\n        }\n    }\n\n    /// Čuva sadašnje stanje i vraća redni broj te verzije.\n    pub fn save(&mut self) -> usize {\n        // Dva broja, ma koliki bio niz.\n        self.saved.push((self.changes.len(), self.len));\n        self.saved.len() - 1\n    }\n\n    /// Menja element. `false` ako tog mesta nema.\n    pub fn set(&mut self, at: usize, value: T) -> bool {\n        let known = at < self.len;\n        if known {\n            // Početni niz se ne dira. Izmena se samo dopiše.\n            self.changes.push((at, value));\n        }\n        known\n    }\n\n    pub fn push(&mut self, value: T) {\n        // Nov element je izmena mesta odmah iza kraja.\n        self.changes.push((self.len, value));\n        self.len += 1;\n    }\n\n    /// Element sadašnjeg stanja.\n    pub fn now(&self, at: usize) -> Option<&T> {\n        self.find(self.changes.len(), at)\n    }\n\n    /// Element sačuvane verzije.\n    pub fn version(&self, version: usize, at: usize) -> Option<&T> {\n        let &(count, len) = self.saved.get(version)?;\n        if at < len { self.find(count, at) } else { None }\n    }\n\n    /// Važi poslednja izmena tog mesta među prvih `count`.\n    fn find(&self, count: usize, at: usize) -> Option<&T> {\n        let old = self.changes[..count].iter().rev();\n        match old.into_iter().find(|change| change.0 == at) {\n            Some(change) => Some(&change.1),\n            // Mesto nije menjano, pa važi početna vrednost.\n            None => self.base.get(at),\n        }\n    }\n\n    /// Ceo niz sadašnjeg stanja: početni, pa sve izmene redom.\n    pub fn to_vec(&self) -> Vec<T> {\n        let mut items = self.base.clone();\n        for (at, value) in &self.changes {\n            if *at < items.len() {\n                items[*at] = value.clone();\n            } else {\n                items.push(value.clone());\n            }\n        }\n        items\n    }\n\n    /// Zaboravlja sve verzije, a sadašnje stanje postaje početno.\n    pub fn forget(&mut self) {\n        for (at, value) in self.changes.drain(..) {\n            if at < self.base.len() {\n                self.base[at] = value;\n            } else {\n                self.base.push(value);\n            }\n        }\n        self.saved.clear();\n    }\n}\n",
  "clones": "pub struct History<T> {\n    now: Vec<T>,\n    saved: Vec<Vec<T>>,\n}\n\nimpl<T: Clone> History<T> {\n    pub fn new(items: Vec<T>) -> Self {\n        let saved = Vec::new();\n        Self { now: items, saved }\n    }\n\n    /// Čuva sadašnje stanje i vraća redni broj te verzije.\n    pub fn save(&mut self) -> usize {\n        // Prepisuju se svi elementi, i oni koji se neće promeniti.\n        self.saved.push(self.now.clone());\n        self.saved.len() - 1\n    }\n\n    /// Menja element. `false` ako tog mesta nema.\n    pub fn set(&mut self, at: usize, value: T) -> bool {\n        let Some(place) = self.now.get_mut(at) else {\n            return false;\n        };\n        // Sačuvane verzije su posebni nizovi, pa ih ovo ne dira.\n        *place = value;\n        true\n    }\n\n    pub fn push(&mut self, value: T) {\n        self.now.push(value);\n    }\n\n    pub fn now(&self) -> &[T] {\n        &self.now\n    }\n\n    pub fn version(&self, version: usize) -> Option<&[T]> {\n        self.saved.get(version).map(Vec::as_slice)\n    }\n\n    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.\n    pub fn forget(&mut self) {\n        self.saved.clear();\n    }\n}\n",
  "vector": "use std::rc::Rc;\n\n#[derive(Clone)]\nenum Node<T> {\n    Leaf(Vec<T>),\n    Inner(Vec<Rc<Node<T>>>),\n}\n\n/// `B` je najveći broj dece i elemenata u listu; mora biti stepen dvojke.\npub struct Vector<T, const B: usize = 32> {\n    root: Rc<Node<T>>,\n    len: usize,\n    /// Koliko bitova indeksa troše nivoi ispod korena.\n    shift: u32,\n}\n\nimpl<T, const B: usize> Clone for Vector<T, B> {\n    /// Nova verzija: još jedan vlasnik istog korena, bez ijedne kopije.\n    fn clone(&self) -> Self {\n        let root = Rc::clone(&self.root);\n        Self { root, ..*self }\n    }\n}\n\nimpl<T: Clone, const B: usize> Default for Vector<T, B> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T: Clone, const B: usize> Vector<T, B> {\n    /// Broj bitova za jedan nivo: 5 kad je `B` 32.\n    const BITS: u32 = {\n        assert!(B.is_power_of_two() && B > 1);\n        B.trailing_zeros()\n    };\n\n    pub fn new() -> Self {\n        Self {\n            root: Rc::new(Node::Leaf(Vec::new())),\n            len: 0,\n            shift: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    pub fn get(&self, at: usize) -> Option<&T> {\n        if at >= self.len {\n            return None;\n        }\n        let (mut node, mut shift) = (&*self.root, self.shift);\n        loop {\n            node = match node {\n                // Bitovi ovog nivoa su redni broj deteta.\n                Node::Inner(kids) => &kids[(at >> shift) & (B - 1)],\n                Node::Leaf(items) => return items.get(at & (B - 1)),\n            };\n            shift -= Self::BITS;\n        }\n    }\n\n    /// Menja element. `false` ako tog mesta nema.\n    pub fn set(&mut self, at: usize, value: T) -> bool {\n        if at >= self.len {\n            return false;\n        }\n        let mut shift = self.shift;\n        // Ako koren drži i neka verzija, ovde nastaje njegova kopija.\n        let mut node = Rc::make_mut(&mut self.root);\n        loop {\n            match node {\n                Node::Inner(kids) => {\n                    let kid = &mut kids[(at >> shift) & (B - 1)];\n                    // Isto pitanje na svakom nivou: ima li još vlasnika?\n                    node = Rc::make_mut(kid);\n                }\n                Node::Leaf(items) => {\n                    items[at & (B - 1)] = value;\n                    return true;\n                }\n            }\n            shift -= Self::BITS;\n        }\n    }\n\n    pub fn push(&mut self, value: T) {\n        let at = self.len;\n        if at == B << self.shift {\n            // Stablo je puno. Stari koren postaje prvo dete novog.\n            let old = Rc::clone(&self.root);\n            self.root = Rc::new(Node::Inner(vec![old]));\n            self.shift += Self::BITS;\n        }\n        self.len += 1;\n        let mut shift = self.shift;\n        let root = &mut self.root;\n        let mut node = Rc::make_mut(root);\n        loop {\n            match node {\n                Node::Inner(kids) => {\n                    let slot = (at >> shift) & (B - 1);\n                    if slot == kids.len() {\n                        // Ovde još nema grane, pa se otvara prazna.\n                        kids.push(Rc::new(Self::empty(shift)));\n                    }\n                    node = Rc::make_mut(&mut kids[slot]);\n                }\n                Node::Leaf(items) => return items.push(value),\n            }\n            shift -= Self::BITS;\n        }\n    }\n\n    /// Prazno dete čvora koji je na visini `shift`.\n    fn empty(shift: u32) -> Node<T> {\n        if shift == Self::BITS {\n            Node::Leaf(Vec::new())\n        } else {\n            Node::Inner(Vec::new())\n        }\n    }\n\n    /// Obilazi elemente redom, ceo list odjednom.\n    pub fn walk(&self, mut visit: impl FnMut(&[T])) {\n        fn go<T>(node: &Node<T>, visit: &mut impl FnMut(&[T])) {\n            match node {\n                Node::Inner(kids) => {\n                    for kid in kids {\n                        go(kid, visit);\n                    }\n                }\n                Node::Leaf(items) => visit(items),\n            }\n        }\n        go(&self.root, &mut visit);\n    }\n}\n"
 },
 "bench": {
  "verzija": [
   {
    "n": 10,
    "clones": 36.053,
    "changes": 10.97,
    "vector": 69.619
   },
   {
    "n": 100,
    "clones": 58.644,
    "changes": 10.986,
    "vector": 161.427
   },
   {
    "n": 1000,
    "clones": 199.415,
    "changes": 13.202,
    "vector": 258.614
   },
   {
    "n": 10000,
    "clones": 6895.912,
    "changes": 13.593,
    "vector": 387.953
   },
   {
    "n": 100000,
    "clones": 158054.047,
    "changes": 12.058,
    "vector": 643.038
   },
   {
    "n": 1000000,
    "clones": 1897456.062,
    "changes": 12.367,
    "vector": 1084.175
   }
  ],
  "izmena": [
   {
    "n": 10,
    "clones": 2.414,
    "changes": 4.776,
    "vector": 4.662
   },
   {
    "n": 100,
    "clones": 2.042,
    "changes": 4.094,
    "vector": 8.191
   },
   {
    "n": 1000,
    "clones": 2.053,
    "changes": 4.385,
    "vector": 8.244
   },
   {
    "n": 10000,
    "clones": 2.065,
    "changes": 4.608,
    "vector": 12.478
   },
   {
    "n": 100000,
    "clones": 4.889,
    "changes": 5.263,
    "vector": 23.961
   },
   {
    "n": 1000000,
    "clones": 7.932,
    "changes": 5.471,
    "vector": 42.974
   }
  ],
  "citanje": [
   {
    "n": 10,
    "clones": 0.803,
    "changes": 13.045,
    "vector": 1.349
   },
   {
    "n": 100,
    "clones": 0.8,
    "changes": 62.26,
    "vector": 2.726
   },
   {
    "n": 1000,
    "clones": 0.799,
    "changes": 322.303,
    "vector": 2.707
   },
   {
    "n": 10000,
    "clones": 0.838,
    "changes": 495.195,
    "vector": 4.975
   },
   {
    "n": 100000,
    "clones": 1.211,
    "changes": 516.299,
    "vector": 11.223
   },
   {
    "n": 1000000,
    "clones": 1.521,
    "changes": 513.665,
    "vector": 19.262
   }
  ],
  "prolaz": [
   {
    "n": 10,
    "clones": 7.208,
    "changes": 858.86,
    "vector": 9.706
   },
   {
    "n": 100,
    "clones": 27.541,
    "changes": 927.539,
    "vector": 49.187
   },
   {
    "n": 1000,
    "clones": 212.229,
    "changes": 1592.29,
    "vector": 416.896
   },
   {
    "n": 10000,
    "clones": 1997.66,
    "changes": 5516.955,
    "vector": 5556.306
   },
   {
    "n": 100000,
    "clones": 23579.289,
    "changes": 54579.125,
    "vector": 61619.383
   },
   {
    "n": 1000000,
    "clones": 234983.75,
    "changes": 1077982.75,
    "vector": 544106.938
   }
  ],
  "memorija": [
   {
    "n": 10,
    "clones": 64,
    "changes": 32,
    "vector": 112
   },
   {
    "n": 100,
    "clones": 424,
    "changes": 32,
    "vector": 280
   },
   {
    "n": 1000,
    "clones": 4024,
    "changes": 32,
    "vector": 504
   },
   {
    "n": 10000,
    "clones": 40024,
    "changes": 32,
    "vector": 628.5
   },
   {
    "n": 100000,
    "clones": 400024,
    "changes": 32,
    "vector": 888
   },
   {
    "n": 1000000,
    "clones": 4000024,
    "changes": 32,
    "vector": 1096.5
   }
  ],
  "grananje": [
   {
    "n": 2,
    "verzija": 4685.617,
    "citanje": 190.472,
    "prolaz": 12544770,
    "memorija": 1295.5
   },
   {
    "n": 8,
    "verzija": 1249.418,
    "citanje": 49.98,
    "prolaz": 2380564,
    "memorija": 741
   },
   {
    "n": 32,
    "verzija": 1077.236,
    "citanje": 22.874,
    "prolaz": 547232.188,
    "memorija": 1096.5
   },
   {
    "n": 128,
    "verzija": 1560.713,
    "citanje": 14.639,
    "prolaz": 398379.312,
    "memorija": 2200
   },
   {
    "n": 1024,
    "verzija": 5017.177,
    "citanje": 10.269,
    "prolaz": 280964.344,
    "memorija": 12032
   }
  ]
 },
 "concepts": []
};
