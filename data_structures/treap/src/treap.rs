//! Treap: po ključu stablo pretrage, a po slučajnoj važnosti gomila. Oblik
//! određuju važnosti, pa redosled dolaska na visinu ne utiče.
//! kth, contains, insert, remove: O(log n) očekivano.

struct Node {
    key: i32,
    /// Slučajan broj. Nijedno dete nije važnije od svog roditelja.
    priority: u32,
    /// Broj čvorova u podstablu, zajedno sa ovim.
    size: u32,
    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.
    kids: [u32; 2],
}

pub struct Treap {
    /// Čvor 0 stoji umesto deteta kog nema, pa mu je veličina uvek 0.
    nodes: Vec<Node>,
    root: u32,
    /// Mesta obrisanih čvorova, za ponovnu upotrebu.
    free: Vec<u32>,
    random: u32,
}

impl Treap {
    pub fn new() -> Self {
        let nobody = Node {
            key: 0,
            priority: 0,
            size: 0,
            kids: [0; 2],
        };
        Self {
            nodes: vec![nobody],
            root: 0,
            free: Vec::new(),
            random: 0x92D6_8CA2,
        }
    }

    pub fn len(&self) -> usize {
        self.size(self.root)
    }

    pub fn is_empty(&self) -> bool {
        self.root == 0
    }

    fn size(&self, at: u32) -> usize {
        self.nodes[at as usize].size as usize
    }

    pub fn contains(&self, key: i32) -> bool {
        // Važnosti ovde nemaju nikakvu ulogu.
        let mut at = self.root;
        while at != 0 {
            let node = &self.nodes[at as usize];
            if node.key == key {
                return true;
            }
            at = node.kids[usize::from(key > node.key)];
        }
        false
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        if self.contains(key) {
            return false;
        }
        let priority = self.roll();
        let (mut up, mut side, mut at) = (0, 0, self.root);
        // Važniji od novog ostaju iznad njega.
        while at != 0 && self.nodes[at as usize].priority >= priority {
            let node = &mut self.nodes[at as usize];
            node.size += 1;
            side = usize::from(key > node.key);
            (up, at) = (at, node.kids[side]);
        }
        // Ostatak ide ispod: manji levo, veći desno.
        let kids = self.split(at, key);
        let node = Node {
            key,
            priority,
            size: 1,
            kids,
        };
        let new = match self.free.pop() {
            Some(old) => {
                self.nodes[old as usize] = node;
                old
            }
            None => {
                self.nodes.push(node);
                (self.nodes.len() - 1) as u32
            }
        };
        self.recount(new);
        self.hang(up, side, new);
        true
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        if !self.contains(key) {
            return false;
        }
        let (mut up, mut side, mut at) = (0, 0, self.root);
        while self.nodes[at as usize].key != key {
            let node = &mut self.nodes[at as usize];
            node.size -= 1;
            side = usize::from(key > node.key);
            (up, at) = (at, node.kids[side]);
        }
        // Dva deteta se spoje u jedno podstablo, i ono dolazi na to mesto.
        let [left, right] = self.nodes[at as usize].kids;
        let joined = self.merge(left, right);
        self.hang(up, side, joined);
        self.free.push(at);
        true
    }

    /// Deli podstablo na manje od `key` i ostale. Dubina rekurzije je
    /// dužina jednog puta.
    fn split(&mut self, at: u32, key: i32) -> [u32; 2] {
        if at == 0 {
            return [0, 0];
        }
        let side = usize::from(key > self.nodes[at as usize].key);
        let next = self.nodes[at as usize].kids[side];
        let mut parts = self.split(next, key);
        // Čvor i njegovo drugo dete ostaju zajedno. Sa strane gde je
        // sečeno dobija nazad ono što pripada njegovom delu.
        self.nodes[at as usize].kids[side] = parts[1 - side];
        parts[1 - side] = at;
        self.recount(at);
        parts
    }

    /// Spaja dva podstabla; svaki ključ iz `left` je manji od svakog iz
    /// `right`.
    fn merge(&mut self, left: u32, right: u32) -> u32 {
        if left == 0 || right == 0 {
            // Jedan je 0, pa je veći broj onaj drugi.
            return left.max(right);
        }
        let priority = |at: u32| self.nodes[at as usize].priority;
        // Na vrhu ostaje važniji, a drugi se spaja sa jednim detetom.
        let top = if priority(left) >= priority(right) {
            let inner = self.nodes[left as usize].kids[1];
            self.nodes[left as usize].kids[1] = self.merge(inner, right);
            left
        } else {
            let inner = self.nodes[right as usize].kids[0];
            self.nodes[right as usize].kids[0] = self.merge(left, inner);
            right
        };
        self.recount(top);
        top
    }

    /// Veličina se računa samo iz dece, pa popravka ide odozdo naviše.
    fn recount(&mut self, at: u32) {
        let [left, right] = self.nodes[at as usize].kids;
        let size = self.size(left) + self.size(right) + 1;
        self.nodes[at as usize].size = size as u32;
    }

    fn hang(&mut self, up: u32, side: usize, at: u32) {
        if up == 0 {
            self.root = at;
        } else {
            self.nodes[up as usize].kids[side] = at;
        }
    }

    /// Sledeći slučajan broj (xorshift).
    fn roll(&mut self) -> u32 {
        self.random ^= self.random << 13;
        self.random ^= self.random >> 17;
        self.random ^= self.random << 5;
        self.random
    }

    /// Ključ koji ima tačno `k` manjih od sebe.
    pub fn kth(&self, mut k: usize) -> Option<i32> {
        let mut at = self.root;
        while at != 0 {
            let node = &self.nodes[at as usize];
            // Toliko ih je u ovom podstablu ispred samog čvora.
            let before = self.size(node.kids[0]);
            if k == before {
                return Some(node.key);
            }
            let right = k > before;
            if right {
                // Levi i sam čvor su preskočeni.
                k -= before + 1;
            }
            at = node.kids[usize::from(right)];
        }
        None
    }

    /// Koliko je ključeva manjih od `key`.
    pub fn rank(&self, key: i32) -> usize {
        let (mut at, mut smaller) = (self.root, 0);
        while at != 0 {
            let node = &self.nodes[at as usize];
            let right = key > node.key;
            if right {
                smaller += self.size(node.kids[0]) + 1;
            }
            at = node.kids[usize::from(right)];
        }
        smaller
    }

    pub fn to_vec(&self) -> Vec<i32> {
        let (mut keys, mut waiting) = (Vec::new(), Vec::new());
        let mut at = self.root;
        loop {
            while at != 0 {
                waiting.push(at);
                at = self.nodes[at as usize].kids[0];
            }
            let Some(next) = waiting.pop() else {
                return keys;
            };
            keys.push(self.nodes[next as usize].key);
            at = self.nodes[next as usize].kids[1];
        }
    }

    /// Broj zauzetih mesta za čvorove, i praznih koja čekaju.
    pub fn places(&self) -> usize {
        self.nodes.len()
    }

    /// Za svaki čvor, redom po ključu: ključ, dubina i važnost.
    pub fn shape(&self) -> Vec<(i32, usize, u32)> {
        let (mut shape, mut waiting) = (Vec::new(), vec![(self.root, 0)]);
        while let Some((at, depth)) = waiting.pop() {
            if at != 0 {
                let node = &self.nodes[at as usize];
                shape.push((node.key, depth, node.priority));
                waiting.extend(node.kids.map(|kid| (kid, depth + 1)));
            }
        }
        shape.sort_unstable();
        shape
    }
}

impl Default for Treap {
    fn default() -> Self {
        Self::new()
    }
}
