//! Splay tree: nađen ključ se popne do korena, ali po dva nivoa u koraku.
//! Time se put kojim se došlo usput skrati otprilike na pola.
//! contains, insert i remove: O(log n) amortizovano.

struct Node {
    key: i32,
    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.
    kids: [u32; 2],
}

pub struct SplayTree {
    /// Čvor 0 stoji umesto deteta kog nema.
    nodes: Vec<Node>,
    root: u32,
    /// Put poslednje pretrage, od korena. Pamti se da se ne bi svaki put
    /// zauzimala nova memorija.
    path: Vec<u32>,
    /// Mesta obrisanih čvorova, za ponovnu upotrebu.
    free: Vec<u32>,
}

impl SplayTree {
    pub fn new() -> Self {
        let nobody = Node {
            key: 0,
            kids: [0; 2],
        };
        Self {
            nodes: vec![nobody],
            root: 0,
            path: Vec::new(),
            free: Vec::new(),
        }
    }

    /// Traži se `&mut self`: i čitanje premešta čvorove.
    pub fn contains(&mut self, key: i32) -> bool {
        self.find(key);
        self.splay();
        // Ako ključ postoji, sada je u korenu.
        self.root != 0 && self.nodes[self.root as usize].key == key
    }

    /// U `path` upiše put do ključa, ili do mesta gde bi stajao.
    fn find(&mut self, key: i32) {
        self.path.clear();
        let mut at = self.root;
        while at != 0 {
            self.path.push(at);
            let node = &self.nodes[at as usize];
            if node.key == key {
                break;
            }
            at = node.kids[usize::from(key > node.key)];
        }
    }

    /// Poslednji sa puta se penje do korena, po dva nivoa u koraku.
    fn splay(&mut self) {
        let Some(at) = self.path.pop() else {
            return;
        };
        self.root = at;
        while let Some(up) = self.path.pop() {
            let side = self.side(up, at);
            let Some(top) = self.path.pop() else {
                // Zig: roditelj je koren, pa ostaje samo jedan nivo.
                self.rotate(up, side);
                break;
            };
            // Ko je držao `top`, posle koraka drži `at`.
            let hold = self.path.last().copied();
            let place = hold.map(|above| self.side(above, top));
            let bend = self.side(top, up);
            if bend == side {
                // Zig-zig, ista strana: prvo se okreće gornja veza.
                self.rotate(top, bend);
                self.rotate(up, side);
            } else {
                // Zig-zag, dve strane: dve rotacije oko istog čvora.
                self.nodes[top as usize].kids[bend] = self.rotate(up, side);
                self.rotate(top, bend);
            }
            if let (Some(above), Some(place)) = (hold, place) {
                self.nodes[above as usize].kids[place] = at;
            }
        }
    }

    /// Dete na strani `side` dolazi iznad čvora `low`, i vraća se njegov
    /// broj. Ko je bio između njih, menja roditelja.
    fn rotate(&mut self, low: u32, side: usize) -> u32 {
        let high = self.nodes[low as usize].kids[side];
        let middle = self.nodes[high as usize].kids[1 - side];
        self.nodes[low as usize].kids[side] = middle;
        self.nodes[high as usize].kids[1 - side] = low;
        high
    }

    /// Na kojoj je strani čvora `up` njegovo dete `at`.
    fn side(&self, up: u32, at: u32) -> usize {
        usize::from(self.nodes[up as usize].kids[1] == at)
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        if self.contains(key) {
            return false;
        }
        // U korenu je sada sused novog ključa: prvi manji ili prvi veći.
        // Novi dolazi iznad njega, a jedno njegovo dete prelazi novom.
        let mut kids = [self.root; 2];
        if self.root != 0 {
            let old = &mut self.nodes[self.root as usize];
            let side = usize::from(key > old.key);
            kids[side] = std::mem::take(&mut old.kids[side]);
        }
        let node = Node { key, kids };
        self.root = match self.free.pop() {
            Some(old) => {
                self.nodes[old as usize] = node;
                old
            }
            None => {
                self.nodes.push(node);
                (self.nodes.len() - 1) as u32
            }
        };
        true
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        if !self.contains(key) {
            return false;
        }
        let gone = self.root;
        let [left, right] = self.nodes[gone as usize].kids;
        self.free.push(gone);
        self.root = left;
        if left == 0 {
            self.root = right;
            return true;
        }
        // Svi levi su manji od `key`, pa ova pretraga na vrh dovede
        // najveći od njih. On nema desno dete, i tu staje desna strana.
        self.contains(key);
        self.nodes[self.root as usize].kids[1] = right;
        true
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

    /// Koliko čvorova prolazi pretraga za `key`. Stablo se ne menja.
    pub fn steps(&self, key: i32) -> usize {
        let (mut at, mut count) = (self.root, 0);
        while at != 0 {
            count += 1;
            let node = &self.nodes[at as usize];
            if node.key == key {
                break;
            }
            at = node.kids[usize::from(key > node.key)];
        }
        count
    }

    /// Najdublji ključ, i broj čvorova na putu do njega.
    pub fn deepest(&self) -> Option<(i32, usize)> {
        let (mut best, mut waiting) = (None, vec![(self.root, 1)]);
        while let Some((at, depth)) = waiting.pop() {
            if at != 0 {
                let node = &self.nodes[at as usize];
                if best.is_none_or(|(_, most)| depth > most) {
                    best = Some((node.key, depth));
                }
                waiting.extend(node.kids.map(|kid| (kid, depth + 1)));
            }
        }
        best
    }
}

impl Default for SplayTree {
    fn default() -> Self {
        Self::new()
    }
}
