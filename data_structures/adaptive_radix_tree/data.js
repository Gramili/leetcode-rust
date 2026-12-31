// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "art": "/// Veza ka čvoru ili listu: donja tri bita kažu oblik, a ostali mesto.\ntype Link = u32;\nconst LEAF: u32 = 0;\nconst FOUR: u32 = 1;\nconst SIXTEEN: u32 = 2;\nconst FORTY_EIGHT: u32 = 3;\nconst FULL: u32 = 4;\n/// Nema ničega: oblik 7 ne postoji.\nconst NONE: Link = u32::MAX;\n\nfn link(kind: u32, at: usize) -> Link {\n    (at as u32) << 3 | kind\n}\n\n/// Bajt adrese na zadatoj dubini, od najvažnijeg.\nfn byte(address: u32, depth: u8) -> u8 {\n    address.to_be_bytes()[usize::from(depth)]\n}\n\n/// Koliko početnih bajtova je isto.\nfn common(a: u32, b: u32) -> u8 {\n    ((a ^ b).leading_zeros() / 8) as u8\n}\n\n#[derive(Clone, Copy)]\nstruct Head {\n    /// Bilo koja adresa ispod čvora: prvih `depth` bajtova im je isto.\n    sample: u32,\n    /// Koji bajt adrese ovde bira dete.\n    depth: u8,\n    count: u8,\n}\n\n/// Oblici 4 i 16: uređeni bajtovi, i uz svaki veza na istom mestu.\nstruct Small<const N: usize> {\n    head: Head,\n    bytes: [u8; N],\n    kids: [Link; N],\n}\n\n/// Oblik 48: za svaki bajt mesto u kraćem nizu veza.\nstruct Middle {\n    head: Head,\n    places: [u8; 256],\n    kids: [Link; 48],\n}\nconst EMPTY: u8 = u8::MAX;\n\n/// Oblik 256: bajt je mesto.\nstruct Full {\n    head: Head,\n    kids: [Link; 256],\n}\n\nimpl<const N: usize> Small<N> {\n    fn new(sample: u32, depth: u8) -> Self {\n        Small {\n            head: Head {\n                sample,\n                depth,\n                count: 0,\n            },\n            bytes: [0; N],\n            kids: [NONE; N],\n        }\n    }\n\n    /// Mesto bajta. Porede se svi, pa nema grananja usput.\n    fn place(&self, byte: u8) -> Option<usize> {\n        let mut same = 0u32;\n        for (i, &b) in self.bytes.iter().enumerate() {\n            same |= u32::from(b == byte) << i;\n        }\n        // Polja iza popunjenih ne važe, ma šta u njima pisalo.\n        same &= (1 << self.head.count) - 1;\n        (same != 0).then(|| same.trailing_zeros() as usize)\n    }\n\n    /// Vraća `false` kad nema mesta.\n    fn add(&mut self, byte: u8, kid: Link) -> bool {\n        let n = usize::from(self.head.count);\n        if n == N {\n            return false;\n        }\n        let at = self.bytes[..n].partition_point(|&b| b < byte);\n        self.bytes.copy_within(at..n, at + 1);\n        self.kids.copy_within(at..n, at + 1);\n        self.bytes[at] = byte;\n        self.kids[at] = kid;\n        self.head.count += 1;\n        true\n    }\n\n    fn pairs(&self) -> impl Iterator<Item = (u8, Link)> + '_ {\n        let n = usize::from(self.head.count);\n        let kids = self.kids[..n].iter().copied();\n        self.bytes[..n].iter().copied().zip(kids)\n    }\n}\n\nimpl Middle {\n    fn add(&mut self, byte: u8, kid: Link) -> bool {\n        if self.head.count == 48 {\n            return false;\n        }\n        self.places[usize::from(byte)] = self.head.count;\n        self.kids[usize::from(self.head.count)] = kid;\n        self.head.count += 1;\n        true\n    }\n\n    fn pairs(&self) -> impl Iterator<Item = (u8, Link)> + '_ {\n        // Redosled dolazi iz niza mesta, a ne iz niza veza.\n        let used = |&b: &u8| self.places[usize::from(b)] != EMPTY;\n        let kid = |b| self.kids[usize::from(self.places[usize::from(b)])];\n        (0..=u8::MAX).filter(used).map(move |b| (b, kid(b)))\n    }\n}\n\n/// Čvorovi jednog oblika. Mesto onog koji je prerastao čeka sledećeg.\nstruct Pool<T> {\n    items: Vec<T>,\n    free: Vec<usize>,\n}\n\nimpl<T> Pool<T> {\n    const NEW: Self = Pool {\n        items: Vec::new(),\n        free: Vec::new(),\n    };\n\n    fn put(&mut self, item: T) -> usize {\n        match self.free.pop() {\n            Some(at) => {\n                self.items[at] = item;\n                at\n            }\n            None => {\n                self.items.push(item);\n                self.items.len() - 1\n            }\n        }\n    }\n\n    fn len(&self) -> usize {\n        self.items.len() - self.free.len()\n    }\n}\n\npub struct Hosts {\n    root: Link,\n    /// Cela adresa i njena vrednost.\n    leaves: Vec<(u32, u32)>,\n    four: Pool<Small<4>>,\n    sixteen: Pool<Small<16>>,\n    middle: Pool<Middle>,\n    full: Pool<Full>,\n}\n\nimpl Hosts {\n    pub fn new() -> Self {\n        Hosts {\n            root: NONE,\n            leaves: Vec::new(),\n            four: Pool::NEW,\n            sixteen: Pool::NEW,\n            middle: Pool::NEW,\n            full: Pool::NEW,\n        }\n    }\n\n    pub fn get(&self, address: u32) -> Option<u32> {\n        let mut link = self.root;\n        loop {\n            if link & 7 == LEAF {\n                // Preskočeni bajtovi nisu gledani: poredi se cela adresa.\n                let (found, value) = self.leaves[(link >> 3) as usize];\n                return (found == address).then_some(value);\n            }\n            link = self.kid(link, address)?;\n        }\n    }\n\n    /// Dete u koje vodi bajt adrese na dubini čvora.\n    fn kid(&self, link: Link, address: u32) -> Option<Link> {\n        let at = (link >> 3) as usize;\n        match link & 7 {\n            FOUR => {\n                let node = &self.four.items[at];\n                let place = node.place(byte(address, node.head.depth))?;\n                Some(node.kids[place])\n            }\n            SIXTEEN => {\n                let node = &self.sixteen.items[at];\n                let place = node.place(byte(address, node.head.depth))?;\n                Some(node.kids[place])\n            }\n            FORTY_EIGHT => {\n                let node = &self.middle.items[at];\n                let b = byte(address, node.head.depth);\n                // Dva čitanja, bez traženja: prvo mesto, pa veza.\n                let place = node.places[usize::from(b)];\n                node.kids.get(usize::from(place)).copied()\n            }\n            FULL => {\n                let node = &self.full.items[at];\n                let b = byte(address, node.head.depth);\n                let kid = node.kids[usize::from(b)];\n                (kid != NONE).then_some(kid)\n            }\n            _ => None,\n        }\n    }\n\n    /// Jedna adresa ispod veze, i dubina na kojoj se dalje bira.\n    fn head(&self, link: Link) -> (u32, u8) {\n        let at = (link >> 3) as usize;\n        let head = match link & 7 {\n            LEAF => return (self.leaves[at].0, 4),\n            FOUR => self.four.items[at].head,\n            SIXTEEN => self.sixteen.items[at].head,\n            FORTY_EIGHT => self.middle.items[at].head,\n            _ => self.full.items[at].head,\n        };\n        (head.sample, head.depth)\n    }\n\n    /// Vraća staru vrednost, ako je adresa već bila upisana.\n    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {\n        let leaf = link(LEAF, self.leaves.len());\n        if self.root == NONE {\n            self.leaves.push((address, value));\n            self.root = leaf;\n            return None;\n        }\n        // `up` je čvor iznad; veza ka trenutnom je njegovo dete.\n        let (mut up, mut at) = (NONE, self.root);\n        loop {\n            let (sample, depth) = self.head(at);\n            let same = common(sample, address);\n            if same == 4 && at & 7 == LEAF {\n                let old = &mut self.leaves[(at >> 3) as usize].1;\n                return Some(std::mem::replace(old, value));\n            }\n            if same < depth {\n                // Razilaze se pre ovog čvora: iznad njega dolazi nov.\n                let mut node = Small::new(address, same);\n                node.add(byte(self.head(at).0, same), at);\n                node.add(byte(address, same), leaf);\n                let new = link(FOUR, self.four.put(node));\n                self.leaves.push((address, value));\n                self.replace(up, address, new);\n                return None;\n            }\n            let Some(next) = self.kid(at, address) else {\n                self.leaves.push((address, value));\n                let new = self.add(at, byte(address, depth), leaf);\n                if new != at {\n                    // Čvor je prerastao u veći, na drugom mestu.\n                    self.replace(up, address, new);\n                }\n                return None;\n            };\n            (up, at) = (at, next);\n        }\n    }\n\n    /// Upiše `new` tamo gde čvor `up` vodi za ovu adresu.\n    fn replace(&mut self, up: Link, address: u32, new: Link) {\n        if up == NONE {\n            self.root = new;\n            return;\n        }\n        let (at, b) = ((up >> 3) as usize, byte(address, self.head(up).1));\n        let kid = match up & 7 {\n            FOUR => {\n                let node = &mut self.four.items[at];\n                node.place(b).map(|place| &mut node.kids[place])\n            }\n            SIXTEEN => {\n                let node = &mut self.sixteen.items[at];\n                node.place(b).map(|place| &mut node.kids[place])\n            }\n            FORTY_EIGHT => {\n                let node = &mut self.middle.items[at];\n                node.kids.get_mut(usize::from(node.places[usize::from(b)]))\n            }\n            _ => Some(&mut self.full.items[at].kids[usize::from(b)]),\n        };\n        if let Some(kid) = kid {\n            *kid = new;\n        }\n    }\n\n    /// Doda dete. Pun čvor se prepiše u sledeći veći oblik, i vraća se\n    /// veza ka njemu.\n    fn add(&mut self, to: Link, byte: u8, kid: Link) -> Link {\n        let at = (to >> 3) as usize;\n        match to & 7 {\n            FOUR => {\n                let node = &mut self.four.items[at];\n                if node.add(byte, kid) {\n                    return to;\n                }\n                let Head { sample, depth, .. } = node.head;\n                let mut bigger = Small::<16>::new(sample, depth);\n                for (byte, kid) in node.pairs() {\n                    bigger.add(byte, kid);\n                }\n                bigger.add(byte, kid);\n                self.four.free.push(at);\n                link(SIXTEEN, self.sixteen.put(bigger))\n            }\n            SIXTEEN => {\n                let node = &mut self.sixteen.items[at];\n                if node.add(byte, kid) {\n                    return to;\n                }\n                let mut bigger = Middle {\n                    head: Head {\n                        count: 0,\n                        ..node.head\n                    },\n                    places: [EMPTY; 256],\n                    kids: [NONE; 48],\n                };\n                for (byte, kid) in node.pairs() {\n                    bigger.add(byte, kid);\n                }\n                bigger.add(byte, kid);\n                self.sixteen.free.push(at);\n                link(FORTY_EIGHT, self.middle.put(bigger))\n            }\n            FORTY_EIGHT => {\n                let node = &mut self.middle.items[at];\n                if node.add(byte, kid) {\n                    return to;\n                }\n                let (head, mut kids) = (node.head, [NONE; 256]);\n                for (byte, kid) in node.pairs() {\n                    kids[usize::from(byte)] = kid;\n                }\n                kids[usize::from(byte)] = kid;\n                self.middle.free.push(at);\n                link(FULL, self.full.put(Full { head, kids }))\n            }\n            _ => {\n                self.full.items[at].kids[usize::from(byte)] = kid;\n                to\n            }\n        }\n    }\n\n    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.\n    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {\n        let mut at = self.root;\n        while at != NONE {\n            let (sample, depth) = self.head(at);\n            if u32::from(depth) >= len {\n                // Ispod je isto sve do `depth`: dovoljna je jedna adresa.\n                if u32::from(common(sample, net)) >= len {\n                    self.walk(at, &mut see);\n                }\n                return;\n            }\n            at = self.kid(at, net).unwrap_or(NONE);\n        }\n    }\n\n    fn walk(&self, from: Link, see: &mut impl FnMut(u32, u32)) {\n        let at = (from >> 3) as usize;\n        match from & 7 {\n            LEAF => see(self.leaves[at].0, self.leaves[at].1),\n            FOUR => {\n                let pairs = self.four.items[at].pairs();\n                pairs.for_each(|(_, kid)| self.walk(kid, see));\n            }\n            SIXTEEN => {\n                let pairs = self.sixteen.items[at].pairs();\n                pairs.for_each(|(_, kid)| self.walk(kid, see));\n            }\n            FORTY_EIGHT => {\n                let pairs = self.middle.items[at].pairs();\n                pairs.for_each(|(_, kid)| self.walk(kid, see));\n            }\n            _ => {\n                let kids = self.full.items[at].kids.iter();\n                let used = kids.filter(|&&kid| kid != NONE);\n                used.for_each(|&kid| self.walk(kid, see));\n            }\n        }\n    }\n\n    /// Broj čvorova oblika 4, 16, 48 i 256.\n    pub fn shapes(&self) -> [usize; 4] {\n        let small = [self.four.len(), self.sixteen.len()];\n        [small[0], small[1], self.middle.len(), self.full.len()]\n    }\n}\n\n/// Veličine oblika 4, 16, 48 i 256 u bajtovima.\npub fn sizes() -> [usize; 4] {\n    use std::mem::size_of;\n    let small = [size_of::<Small<4>>(), size_of::<Small<16>>()];\n    [small[0], small[1], size_of::<Middle>(), size_of::<Full>()]\n}\n\nimpl Default for Hosts {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "ordered": "use std::collections::BTreeMap;\n\n#[derive(Default)]\npub struct Hosts {\n    map: BTreeMap<u32, u32>,\n}\n\nimpl Hosts {\n    /// Vraća staru vrednost, ako je adresa već bila upisana.\n    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {\n        self.map.insert(address, value)\n    }\n\n    pub fn get(&self, address: u32) -> Option<u32> {\n        self.map.get(&address).copied()\n    }\n\n    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.\n    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {\n        // Bajtovi posle početka idu od samih nula do samih jedinica.\n        let rest = u32::MAX.checked_shr(8 * len).unwrap_or(0);\n        let range = net & !rest..=net | rest;\n        for (&address, &value) in self.map.range(range) {\n            see(address, value);\n        }\n    }\n}\n",
  "trie": "/// Nula znači da grane nema: na koren niko ne pokazuje.\ntype Node = [u32; 256];\n\npub struct Hosts {\n    /// Čvor 0 je koren. U poslednjem nivou je mesto u `values`, plus 1.\n    nodes: Vec<Node>,\n    values: Vec<u32>,\n}\n\nimpl Hosts {\n    pub fn new() -> Self {\n        Hosts {\n            nodes: vec![[0; 256]],\n            values: Vec::new(),\n        }\n    }\n\n    pub fn get(&self, address: u32) -> Option<u32> {\n        let mut at = 0;\n        for byte in address.to_be_bytes() {\n            // Nema nikakvog poređenja: bajt je redni broj polja.\n            at = self.nodes[at][usize::from(byte)] as usize;\n            if at == 0 {\n                return None;\n            }\n        }\n        Some(self.values[at - 1])\n    }\n\n    /// Vraća staru vrednost, ako je adresa već bila upisana.\n    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {\n        let [a, b, c, last] = address.to_be_bytes();\n        let mut at = 0;\n        for byte in [a, b, c] {\n            let mut next = self.nodes[at][usize::from(byte)];\n            if next == 0 {\n                // Nov čvor odmah ima svih 256 polja, i kad treba jedno.\n                next = self.nodes.len() as u32;\n                self.nodes.push([0; 256]);\n                self.nodes[at][usize::from(byte)] = next;\n            }\n            at = next as usize;\n        }\n        let field = &mut self.nodes[at][usize::from(last)];\n        if *field != 0 {\n            let old = &mut self.values[*field as usize - 1];\n            return Some(std::mem::replace(old, value));\n        }\n        self.values.push(value);\n        *field = self.values.len() as u32;\n        None\n    }\n\n    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.\n    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {\n        let mut at = 0;\n        let start = net.to_be_bytes();\n        for &byte in &start[..len as usize] {\n            at = self.nodes[at][usize::from(byte)] as usize;\n            if at == 0 {\n                return;\n            }\n        }\n        // Od adrese se zadrži početak, a ostatak dopiše obilazak.\n        let known = net.checked_shr(32 - 8 * len).unwrap_or(0);\n        self.walk(at, known, 4 - len, &mut see);\n    }\n\n    fn walk(\n        &self,\n        at: usize,\n        known: u32,\n        // Koliko bajtova još nije poznato.\n        left: u32,\n        see: &mut impl FnMut(u32, u32),\n    ) {\n        if left == 0 {\n            see(known, self.values[at - 1]);\n            return;\n        }\n        // Prolazi se kroz svih 256 polja, i prazna.\n        for (byte, &next) in (0..).zip(&self.nodes[at]) {\n            if next != 0 {\n                self.walk(next as usize, known << 8 | byte, left - 1, see);\n            }\n        }\n    }\n\n    pub fn nodes(&self) -> usize {\n        self.nodes.len()\n    }\n}\n\nimpl Default for Hosts {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "gusto": [
   {
    "n": 1000,
    "hash": 22.97,
    "ordered": 59.97,
    "trie": 10.92,
    "art": 20.16
   },
   {
    "n": 10000,
    "hash": 23.49,
    "ordered": 82.36,
    "trie": 11.36,
    "art": 19.84
   },
   {
    "n": 100000,
    "hash": 33.97,
    "ordered": 121.27,
    "trie": 17.08,
    "art": 38.12
   },
   {
    "n": 1000000,
    "hash": 40.82,
    "ordered": 225.79,
    "trie": 19.74,
    "art": 55.13
   }
  ],
  "mreze": [
   {
    "n": 1000,
    "hash": 22.97,
    "ordered": 61.14,
    "trie": 11.02,
    "art": 22.85
   },
   {
    "n": 10000,
    "hash": 23.59,
    "ordered": 82.18,
    "trie": 14.01,
    "art": 26.67
   },
   {
    "n": 100000,
    "hash": 33.95,
    "ordered": 120.68,
    "trie": 22.43,
    "art": 56.42
   },
   {
    "n": 1000000,
    "hash": 39.98,
    "ordered": 225.25,
    "trie": 30.21,
    "art": 69.76
   }
  ],
  "retko": [
   {
    "n": 1000,
    "hash": 23.02,
    "ordered": 59.57,
    "trie": 14.39,
    "art": 29.67
   },
   {
    "n": 10000,
    "hash": 23.92,
    "ordered": 81.38,
    "trie": 22.28,
    "art": 25.8
   },
   {
    "n": 100000,
    "hash": 34.03,
    "ordered": 123.25,
    "trie": 50.22,
    "art": 60.04
   },
   {
    "n": 1000000,
    "hash": 66.96,
    "ordered": 327.96,
    "trie": null,
    "art": 187.79
   }
  ],
  "nema": [
   {
    "n": 1000,
    "hash": 24.04,
    "ordered": 61.97,
    "trie": 9.64,
    "art": 21.54
   },
   {
    "n": 10000,
    "hash": 24.26,
    "ordered": 84.62,
    "trie": 10.64,
    "art": 23.68
   },
   {
    "n": 100000,
    "hash": 28.25,
    "ordered": 125.8,
    "trie": 14.8,
    "art": 40.68
   },
   {
    "n": 1000000,
    "hash": 27.72,
    "ordered": 242.71,
    "trie": 17.7,
    "art": 47.59
   }
  ],
  "opseg": [
   {
    "n": 1000,
    "hash": 3866.15,
    "ordered": 493.47,
    "trie": 872.67,
    "art": 602.42
   },
   {
    "n": 10000,
    "hash": 24431.32,
    "ordered": 549.85,
    "trie": 1177.4,
    "art": 1052.31
   },
   {
    "n": 100000,
    "hash": null,
    "ordered": 663.04,
    "trie": 1215.17,
    "art": 1115.27
   },
   {
    "n": 1000000,
    "hash": null,
    "ordered": 1221.38,
    "trie": 1433.68,
    "art": 1635.64
   }
  ],
  "dodavanje": [
   {
    "n": 1000,
    "hash": 53.68,
    "ordered": 68.77,
    "trie": 15.17,
    "art": 50.74
   },
   {
    "n": 10000,
    "hash": 53.28,
    "ordered": 94.72,
    "trie": 74.51,
    "art": 70.36
   },
   {
    "n": 100000,
    "hash": 54.07,
    "ordered": 133.74,
    "trie": 84.6,
    "art": 103.87
   },
   {
    "n": 1000000,
    "hash": 77.15,
    "ordered": 244.37,
    "trie": 82.54,
    "art": 142.46
   }
  ],
  "memorija_gusto": [
   {
    "n": 1000,
    "hash": 18.45,
    "ordered": 15.16,
    "trie": 12.29,
    "art": 14.7
   },
   {
    "n": 10000,
    "hash": 14.75,
    "ordered": 15.43,
    "trie": 13.11,
    "art": 23.41
   },
   {
    "n": 100000,
    "hash": 11.8,
    "ordered": 15.4,
    "trie": 10.49,
    "art": 18.73
   },
   {
    "n": 1000000,
    "hash": 18.87,
    "ordered": 15.34,
    "trie": 8.39,
    "art": 15.06
   }
  ],
  "memorija_mreze": [
   {
    "n": 1000,
    "hash": 18.45,
    "ordered": 15.46,
    "trie": 69.63,
    "art": 34.18
   },
   {
    "n": 10000,
    "hash": 14.75,
    "ordered": 15.55,
    "trie": 111.41,
    "art": 33.95
   },
   {
    "n": 100000,
    "hash": 11.8,
    "ordered": 15.4,
    "trie": 89.13,
    "art": 43.29
   },
   {
    "n": 1000000,
    "hash": 18.87,
    "ordered": 15.35,
    "trie": 71.3,
    "art": 34.93
   }
  ],
  "memorija_retko": [
   {
    "n": 1000,
    "hash": 18.45,
    "ordered": 15.35,
    "trie": 4198.4,
    "art": 30.06
   },
   {
    "n": 10000,
    "hash": 14.75,
    "ordered": 15.43,
    "trie": 3362,
    "art": 31.04
   },
   {
    "n": 100000,
    "hash": 11.8,
    "ordered": 15.43,
    "trie": 2689.6,
    "art": 27.97
   },
   {
    "n": 1000000,
    "hash": 18.87,
    "ordered": 15.39,
    "trie": null,
    "art": 31.99
   }
  ]
 },
 "concepts": []
};
