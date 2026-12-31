// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "clones": "use std::collections::HashMap;\nuse std::hash::Hash;\n\npub struct History<K, V> {\n    pub now: HashMap<K, V>,\n    saved: Vec<HashMap<K, V>>,\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone> History<K, V> {\n    pub fn new(now: HashMap<K, V>) -> Self {\n        let saved = Vec::new();\n        Self { now, saved }\n    }\n\n    /// Čuva sadašnje stanje i vraća redni broj te verzije.\n    pub fn save(&mut self) -> usize {\n        // Kopira se cela tabela, zajedno sa praznim mestima.\n        self.saved.push(self.now.clone());\n        self.saved.len() - 1\n    }\n\n    pub fn insert(&mut self, key: K, value: V) -> Option<V> {\n        // Sačuvane verzije su posebne tabele, pa ih ovo ne dira.\n        self.now.insert(key, value)\n    }\n\n    pub fn remove(&mut self, key: &K) -> Option<V> {\n        self.now.remove(key)\n    }\n\n    /// Čita iz sačuvane verzije.\n    pub fn get_at(&self, version: usize, key: &K) -> Option<&V> {\n        self.saved.get(version)?.get(key)\n    }\n\n    /// Nastavlja od stare verzije; ona i dalje ostaje sačuvana.\n    pub fn restore(&mut self, version: usize) {\n        self.now = self.saved[version].clone();\n    }\n\n    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.\n    pub fn forget(&mut self) {\n        self.saved.clear();\n    }\n}\n",
  "hamt": "use std::hash::{BuildHasher, Hash, RandomState};\nuse std::rc::Rc;\n\n/// Toliko bitova heša bira dete; čvor zato ima najviše 32 deteta.\nconst BITS: u32 = 5;\n\n#[derive(Clone)]\nstruct Node<K, V> {\n    /// Bit broj i je 1 kad dete broj i postoji.\n    used: u32,\n    /// Samo deca koja postoje, redom po broju.\n    slots: Vec<Slot<K, V>>,\n}\n\n#[derive(Clone)]\nenum Slot<K, V> {\n    /// Jedini ključ na ovom putu.\n    One(K, V),\n    /// Više ključeva kojima je ceo heš isti.\n    Same(Rc<Vec<(K, V)>>),\n    /// Više ključeva koji se razilaze niže.\n    Kid(Rc<Node<K, V>>),\n}\n\n/// Kopija mape je nova verzija: deli celo stablo sa starom.\npub struct Hamt<K, V, S = RandomState> {\n    root: Rc<Node<K, V>>,\n    len: usize,\n    hasher: S,\n}\n\nimpl<K, V> Node<K, V> {\n    /// Bit deteta, i njegovo mesto među onima koja postoje.\n    fn place(&self, hash: u64) -> (u32, usize) {\n        let bit = 1 << (hash % (1 << BITS));\n        // Ispred njega je onoliko dece koliko ima jedinica ispod bita.\n        (bit, (self.used & (bit - 1)).count_ones() as usize)\n    }\n\n    fn visit(&self, visit: &mut impl FnMut(&K, &V)) {\n        for slot in &self.slots {\n            match slot {\n                Slot::One(key, value) => visit(key, value),\n                Slot::Same(pairs) => {\n                    pairs.iter().for_each(|(k, v)| visit(k, v));\n                }\n                Slot::Kid(kid) => kid.visit(visit),\n            }\n        }\n    }\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone> Node<K, V> {\n    fn put<S: BuildHasher>(\n        &mut self,\n        (hash, shift): (u64, u32),\n        (key, value): (K, V),\n        hasher: &S,\n    ) -> Option<V> {\n        let (bit, at) = self.place(hash >> shift);\n        if self.used & bit == 0 {\n            // Deteta nema: upali bit i napravi mu mesto.\n            self.used |= bit;\n            self.slots.insert(at, Slot::One(key, value));\n            return None;\n        }\n        // Ko je već ovde, i koliki je njegov heš?\n        let old = match &mut self.slots[at] {\n            Slot::Kid(kid) => {\n                // Kopira čvor samo ako ga drži još neka verzija.\n                let kid = Rc::make_mut(kid);\n                return kid.put((hash, shift + BITS), (key, value), hasher);\n            }\n            Slot::One(k, v) => {\n                if *k == key {\n                    return Some(std::mem::replace(v, value));\n                }\n                let old = hasher.hash_one(&*k);\n                if old == hash {\n                    let pairs = vec![(k.clone(), v.clone()), (key, value)];\n                    self.slots[at] = Slot::Same(Rc::new(pairs));\n                    return None;\n                }\n                old\n            }\n            Slot::Same(pairs) => {\n                let old = hasher.hash_one(&pairs[0].0);\n                if old == hash {\n                    let pairs = Rc::make_mut(pairs);\n                    let mut all = pairs.iter_mut();\n                    if let Some((_, v)) = all.find(|pair| pair.0 == key) {\n                        return Some(std::mem::replace(v, value));\n                    }\n                    pairs.push((key, value));\n                    return None;\n                }\n                old\n            }\n        };\n        // Heševi se razlikuju dublje: zatečeni silazi u nov čvor.\n        let below = shift + BITS;\n        let moved = self.slots.remove(at);\n        let mut kid = Node {\n            used: 1 << ((old >> below) % (1 << BITS)),\n            slots: vec![moved],\n        };\n        kid.put((hash, below), (key, value), hasher);\n        self.slots.insert(at, Slot::Kid(Rc::new(kid)));\n        None\n    }\n\n    /// Poziva se samo za ključ koji postoji.\n    fn take(&mut self, hash: u64, shift: u32, key: &K) -> Option<V> {\n        let (bit, at) = self.place(hash >> shift);\n        let (value, alone) = match &mut self.slots[at] {\n            Slot::One(..) => {\n                self.used &= !bit;\n                return match self.slots.remove(at) {\n                    Slot::One(_, value) => Some(value),\n                    _ => None,\n                };\n            }\n            Slot::Same(pairs) => {\n                let pairs = Rc::make_mut(pairs);\n                let i = pairs.iter().position(|pair| pair.0 == *key)?;\n                let value = pairs.swap_remove(i).1;\n                let one = pairs.len() == 1;\n                let last = if one { pairs.pop() } else { None };\n                (value, last.map(|(k, v)| Slot::One(k, v)))\n            }\n            Slot::Kid(kid) => {\n                let kid = Rc::make_mut(kid);\n                let value = kid.take(hash, shift + BITS, key)?;\n                // Ostao je sam, pa se više ni od koga ne razilazi.\n                let slot = match kid.slots[..] {\n                    [Slot::One(..) | Slot::Same(_)] => kid.slots.pop(),\n                    _ => None,\n                };\n                (value, slot)\n            }\n        };\n        if let Some(slot) = alone {\n            // Penje se umesto čvora, kao da obrisanog nikad nije bilo.\n            self.slots[at] = slot;\n        }\n        Some(value)\n    }\n\n    /// Koliko čvorova u ovom stablu drugo stablo nema.\n    fn fresh(self: &Rc<Self>, old: Option<&Rc<Self>>) -> usize {\n        // Ista adresa: ispod je sve isto, i tu se ne silazi.\n        if old.is_some_and(|old| Rc::ptr_eq(self, old)) {\n            return 0;\n        }\n        let below = (0..1 << BITS).filter_map(|i| {\n            let pair = old.and_then(|old| old.kid(i));\n            Some(self.kid(i)?.fresh(pair))\n        });\n        1 + below.sum::<usize>()\n    }\n\n    fn kid(&self, i: u64) -> Option<&Rc<Self>> {\n        let (bit, at) = self.place(i);\n        match self.slots.get(at) {\n            Some(Slot::Kid(kid)) if self.used & bit != 0 => Some(kid),\n            _ => None,\n        }\n    }\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone> Hamt<K, V> {\n    pub fn new() -> Self {\n        Self::with_hasher(RandomState::new())\n    }\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone> Default for Hamt<K, V> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone, S: BuildHasher> Hamt<K, V, S> {\n    pub fn with_hasher(hasher: S) -> Self {\n        let root = Node {\n            used: 0,\n            slots: Vec::new(),\n        };\n        Self {\n            root: Rc::new(root),\n            len: 0,\n            hasher,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    pub fn get(&self, key: &K) -> Option<&V> {\n        let mut hash = self.hasher.hash_one(key);\n        let mut node = &self.root;\n        loop {\n            let (bit, at) = node.place(hash);\n            if node.used & bit == 0 {\n                return None;\n            }\n            match &node.slots[at] {\n                Slot::Kid(kid) => node = kid,\n                Slot::One(k, value) => return (k == key).then_some(value),\n                Slot::Same(pairs) => {\n                    let pair = pairs.iter().find(|pair| pair.0 == *key);\n                    return pair.map(|pair| &pair.1);\n                }\n            }\n            // Sledeći nivo gleda sledećih pet bitova.\n            hash >>= BITS;\n        }\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: K, value: V) -> Option<V> {\n        let hash = self.hasher.hash_one(&key);\n        let root = Rc::make_mut(&mut self.root);\n        let old = root.put((hash, 0), (key, value), &self.hasher);\n        self.len += usize::from(old.is_none());\n        old\n    }\n\n    pub fn remove(&mut self, key: &K) -> Option<V> {\n        // Kad ključa nema, ne sme da se kopira nijedan čvor.\n        self.get(key)?;\n        self.len -= 1;\n        let hash = self.hasher.hash_one(key);\n        Rc::make_mut(&mut self.root).take(hash, 0, key)\n    }\n\n    pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {\n        self.root.visit(&mut visit);\n    }\n\n    /// Koliko čvorova ova verzija ima, a stara nema.\n    pub fn new_nodes(&self, old: &Self) -> usize {\n        self.root.fresh(Some(&old.root))\n    }\n}\n\nimpl<K, V, S: Clone> Clone for Hamt<K, V, S> {\n    /// Nova verzija: adresa istog korena, bez ijednog para.\n    fn clone(&self) -> Self {\n        Self {\n            root: Rc::clone(&self.root),\n            len: self.len,\n            hasher: self.hasher.clone(),\n        }\n    }\n}\n",
  "records": "use std::collections::HashMap;\nuse std::hash::Hash;\nuse std::mem;\n\npub struct History<K, V> {\n    /// Uz ključ: od koje verzije važi, i šta. `None` znači obrisan.\n    log: HashMap<K, Vec<(usize, Option<V>)>>,\n    /// Broj koji će dobiti sledeća sačuvana verzija.\n    version: usize,\n}\n\nimpl<K: Hash + Eq + Clone, V: Clone> History<K, V> {\n    pub fn new(now: HashMap<K, V>) -> Self {\n        let first = |(key, value)| (key, vec![(0, Some(value))]);\n        Self {\n            log: now.into_iter().map(first).collect(),\n            version: 0,\n        }\n    }\n\n    /// Čuva sadašnje stanje i vraća redni broj te verzije.\n    pub fn save(&mut self) -> usize {\n        // Ništa se ne kopira. Sledeće izmene dobijaju veći broj.\n        self.version += 1;\n        self.version - 1\n    }\n\n    pub fn insert(&mut self, key: K, value: V) -> Option<V> {\n        let list = self.log.entry(key).or_default();\n        write(list, self.version, Some(value))\n    }\n\n    pub fn remove(&mut self, key: &K) -> Option<V> {\n        let list = self.log.get_mut(key)?;\n        // Ključ koga ionako nema ne treba da dobije još jedan zapis.\n        list.last()?.1.as_ref()?;\n        write(list, self.version, None)\n    }\n\n    pub fn get(&self, key: &K) -> Option<&V> {\n        self.log.get(key)?.last()?.1.as_ref()\n    }\n\n    /// Čita iz sačuvane verzije.\n    pub fn get_at(&self, version: usize, key: &K) -> Option<&V> {\n        if version >= self.version {\n            return None;\n        }\n        let list = self.log.get(key)?;\n        // Važi poslednji zapis koji nije mlađi od te verzije.\n        let count = list.partition_point(|change| change.0 <= version);\n        list[..count].last()?.1.as_ref()\n    }\n\n    /// Nastavlja od stare verzije; ona i dalje ostaje sačuvana.\n    pub fn restore(&mut self, version: usize) {\n        // Ko se posle menjao, ne piše nigde: prolazi se kroz sve ključeve.\n        for list in self.log.values_mut() {\n            let count = list.partition_point(|c| c.0 <= version);\n            if count < list.len() {\n                let old = list[..count].last();\n                let old = old.and_then(|change| change.1.clone());\n                write(list, self.version, old);\n            }\n        }\n    }\n\n    /// Prolazi kroz sve parove sadašnjeg stanja.\n    pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {\n        for (key, list) in &self.log {\n            if let Some((_, Some(value))) = list.last() {\n                visit(key, value);\n            }\n        }\n    }\n\n    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.\n    pub fn forget(&mut self) {\n        self.log.retain(|_, list| {\n            // Ostaje samo poslednji zapis, i to ako ključ postoji.\n            list.drain(..list.len() - 1);\n            list[0].0 = 0;\n            list[0].1.is_some()\n        });\n        self.version = 0;\n    }\n}\n\n/// Upisuje šta važi od verzije `version`, i vraća šta je važilo do sada.\nfn write<V: Clone>(\n    list: &mut Vec<(usize, Option<V>)>,\n    version: usize,\n    value: Option<V>,\n) -> Option<V> {\n    match list.last_mut() {\n        // Od poslednjeg čuvanja je već menjan: isti zapis se prepiše.\n        Some(last) if last.0 == version => mem::replace(&mut last.1, value),\n        last => {\n            let old = last.and_then(|change| change.1.clone());\n            list.push((version, value));\n            old\n        }\n    }\n}\n"
 },
 "bench": {
  "verzija": [
   {
    "n": 10,
    "clones": 83.892,
    "records": 44.444,
    "hamt": 152.825
   },
   {
    "n": 100,
    "clones": 153.726,
    "records": 59.468,
    "hamt": 325.609
   },
   {
    "n": 1000,
    "clones": 5601.697,
    "records": 64.195,
    "hamt": 536.501
   },
   {
    "n": 10000,
    "clones": 108441.828,
    "records": 70.201,
    "hamt": 786.742
   },
   {
    "n": 100000,
    "clones": 1305817.312,
    "records": 84.882,
    "hamt": 1542.964
   },
   {
    "n": 1000000,
    "clones": 17492985.5,
    "records": 81.069,
    "hamt": 2807.891
   }
  ],
  "zaborav": [
   {
    "n": 10,
    "clones": 82.189,
    "records": 37.766,
    "hamt": 169.957
   },
   {
    "n": 100,
    "clones": 162.097,
    "records": 75.421,
    "hamt": 306.699
   },
   {
    "n": 1000,
    "clones": 5262.979,
    "records": 457.671,
    "hamt": 528.261
   },
   {
    "n": 10000,
    "clones": 106665.336,
    "records": 4784.006,
    "hamt": 804.687
   },
   {
    "n": 100000,
    "clones": 1293722.375,
    "records": 47008.012,
    "hamt": 1512.376
   },
   {
    "n": 1000000,
    "clones": 16653631.312,
    "records": 1929802.438,
    "hamt": 2802.213
   }
  ],
  "izmena": [
   {
    "n": 10,
    "clones": 19.523,
    "records": 26.189,
    "hamt": 31.628
   },
   {
    "n": 100,
    "clones": 21.731,
    "records": 29.371,
    "hamt": 41.956
   },
   {
    "n": 1000,
    "clones": 20.386,
    "records": 30.405,
    "hamt": 56.284
   },
   {
    "n": 10000,
    "clones": 24.385,
    "records": 47.093,
    "hamt": 78.165
   },
   {
    "n": 100000,
    "clones": 35.258,
    "records": 64.758,
    "hamt": 125.828
   },
   {
    "n": 1000000,
    "clones": 41.121,
    "records": 73.393,
    "hamt": 182.39
   }
  ],
  "citanje": [
   {
    "n": 10,
    "clones": 18.831,
    "records": 20.794,
    "hamt": 24.334
   },
   {
    "n": 100,
    "clones": 19.053,
    "records": 21.068,
    "hamt": 28.374
   },
   {
    "n": 1000,
    "clones": 19.339,
    "records": 23.94,
    "hamt": 41.197
   },
   {
    "n": 10000,
    "clones": 22.552,
    "records": 40.543,
    "hamt": 63.233
   },
   {
    "n": 100000,
    "clones": 35.785,
    "records": 54.723,
    "hamt": 107.858
   },
   {
    "n": 1000000,
    "clones": 40.481,
    "records": 64.218,
    "hamt": 156.793
   }
  ],
  "staro": [
   {
    "n": 10,
    "clones": 29.982,
    "records": 46.398,
    "hamt": 38.701
   },
   {
    "n": 100,
    "clones": 39.611,
    "records": 38.014,
    "hamt": 56.974
   },
   {
    "n": 1000,
    "clones": 57.719,
    "records": 35.914,
    "hamt": 82.191
   },
   {
    "n": 10000,
    "clones": 53.955,
    "records": 44.478,
    "hamt": 110.677
   },
   {
    "n": 100000,
    "clones": 45.592,
    "records": 59.064,
    "hamt": 154.482
   },
   {
    "n": 1000000,
    "clones": 48.68,
    "records": 67.461,
    "hamt": 208.129
   }
  ],
  "povratak": [
   {
    "n": 10,
    "clones": 490.904,
    "records": 711.474,
    "hamt": 643.844
   },
   {
    "n": 100,
    "clones": 623.15,
    "records": 1666.911,
    "hamt": 2033.711
   },
   {
    "n": 1000,
    "clones": 3523.692,
    "records": 11742.934,
    "hamt": 4475.262
   },
   {
    "n": 10000,
    "clones": 38541.312,
    "records": 124878.219,
    "hamt": 8283.181
   },
   {
    "n": 100000,
    "clones": 863977.438,
    "records": 1236525.75,
    "hamt": 14736.126
   },
   {
    "n": 1000000,
    "clones": 25958257,
    "records": 53884468,
    "hamt": 35849.84
   }
  ],
  "prolaz": [
   {
    "n": 10,
    "clones": 15.971,
    "records": 36.885,
    "hamt": 21.397
   },
   {
    "n": 100,
    "clones": 146.345,
    "records": 367.21,
    "hamt": 240.599
   },
   {
    "n": 1000,
    "clones": 1491.771,
    "records": 5149.426,
    "hamt": 3318.783
   },
   {
    "n": 10000,
    "clones": 19611.25,
    "records": 58489.199,
    "hamt": 66821.422
   },
   {
    "n": 100000,
    "clones": 195226.438,
    "records": 731805.562,
    "hamt": 1086252.875
   },
   {
    "n": 1000000,
    "clones": 3323952,
    "records": 26655936,
    "hamt": 26066508
   }
  ],
  "memorija": [
   {
    "n": 10,
    "clones": 336,
    "records": 40.5,
    "hamt": 326
   },
   {
    "n": 100,
    "clones": 2240,
    "records": 72,
    "hamt": 933.5
   },
   {
    "n": 1000,
    "clones": 34880,
    "records": 72,
    "hamt": 1434.5
   },
   {
    "n": 10000,
    "clones": 278592,
    "records": 72,
    "hamt": 1982
   },
   {
    "n": 100000,
    "clones": 2228288,
    "records": 72,
    "hamt": 2576
   },
   {
    "n": 1000000,
    "clones": 35651648,
    "records": 72,
    "hamt": 3072.5
   }
  ],
  "osnova": [
   {
    "n": 10,
    "clones": 28.8,
    "records": 78.4,
    "hamt": 57.6
   },
   {
    "n": 100,
    "clones": 21.92,
    "records": 66.4,
    "hamt": 60.24
   },
   {
    "n": 1000,
    "clones": 34.832,
    "records": 91.6,
    "hamt": 65.136
   },
   {
    "n": 10000,
    "clones": 27.854,
    "records": 78.069,
    "hamt": 54.794
   },
   {
    "n": 100000,
    "clones": 22.282,
    "records": 67.254,
    "hamt": 58.285
   },
   {
    "n": 1000000,
    "clones": 35.652,
    "records": 93.206,
    "hamt": 65.341
   }
  ]
 },
 "concepts": []
};
