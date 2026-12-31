//! Binarno stablo pretrage u kom svaki čvor zna koliko ih je u njegovom
//! podstablu. K-ti se nalazi spuštanjem, ali oblik niko ne ispravlja.
//! kth, contains, insert i remove: O(visina), a ona ide i do n.

struct Node {
    key: i32,
    /// Broj čvorova u podstablu, zajedno sa ovim.
    size: u32,
    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.
    kids: [u32; 2],
}

pub struct Counted {
    /// Čvor 0 stoji umesto deteta kog nema, pa mu je veličina uvek 0.
    nodes: Vec<Node>,
    root: u32,
    /// Mesta obrisanih čvorova, za ponovnu upotrebu.
    free: Vec<u32>,
}

impl Counted {
    pub fn new() -> Self {
        let nobody = Node {
            key: 0,
            size: 0,
            kids: [0; 2],
        };
        Self {
            nodes: vec![nobody],
            root: 0,
            free: Vec::new(),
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
        // Prvo provera: na putu se veličine menjaju samo ako ima zašto.
        if self.contains(key) {
            return false;
        }
        let (mut up, mut side, mut at) = (0, 0, self.root);
        while at != 0 {
            let node = &mut self.nodes[at as usize];
            // Svako podstablo na putu dobija jednog člana više.
            node.size += 1;
            side = usize::from(key > node.key);
            (up, at) = (at, node.kids[side]);
        }
        let leaf = Node {
            key,
            size: 1,
            kids: [0; 2],
        };
        let new = match self.free.pop() {
            Some(old) => {
                self.nodes[old as usize] = leaf;
                old
            }
            None => {
                self.nodes.push(leaf);
                (self.nodes.len() - 1) as u32
            }
        };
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
        if !self.nodes[at as usize].kids.contains(&0) {
            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a iz stabla
            // izlazi njegov čvor. On nema levo dete.
            let goal = at as usize;
            self.nodes[goal].size -= 1;
            (up, side, at) = (at, 1, self.nodes[goal].kids[1]);
            while self.nodes[at as usize].kids[0] != 0 {
                self.nodes[at as usize].size -= 1;
                (up, side, at) = (at, 0, self.nodes[at as usize].kids[0]);
            }
            self.nodes[goal].key = self.nodes[at as usize].key;
        }
        // Najviše jedno dete, i ono dolazi na mesto obrisanog.
        let [left, right] = self.nodes[at as usize].kids;
        self.hang(up, side, left.max(right));
        self.free.push(at);
        true
    }

    fn hang(&mut self, up: u32, side: usize, at: u32) {
        if up == 0 {
            self.root = at;
        } else {
            self.nodes[up as usize].kids[side] = at;
        }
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

    /// Bez rekurzije, jer stablo sme da bude duboko koliko ima ključeva.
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
}

impl Default for Counted {
    fn default() -> Self {
        Self::new()
    }
}
