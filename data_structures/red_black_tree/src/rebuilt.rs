//! Isto stablo, ali se celo napravi iznova čim neki put postane predug.
use std::cmp::Ordering;
use std::ops::{Index, IndexMut};

/// Redni broj koji ne vodi nikud: deteta nema.
const NONE: u32 = u32::MAX;

struct Node {
    key: i32,
    /// Levo su manji ključevi, desno veći.
    kids: [u32; 2],
}

/// Čvorovi u jednom nizu. Redni broj od četiri bajta umesto osam drži čvor
/// malim, a `nodes[at]` i dalje radi.
struct Nodes(Vec<Node>);

impl Index<u32> for Nodes {
    type Output = Node;
    fn index(&self, at: u32) -> &Node {
        &self.0[at as usize]
    }
}

impl IndexMut<u32> for Nodes {
    fn index_mut(&mut self, at: u32) -> &mut Node {
        &mut self.0[at as usize]
    }
}

pub struct RebuiltTree {
    nodes: Nodes,
    root: u32,
    /// Mesta obrisanih čvorova, za ponovnu upotrebu.
    free: Vec<u32>,
}

impl RebuiltTree {
    pub fn new() -> Self {
        Self {
            nodes: Nodes(Vec::new()),
            root: NONE,
            free: Vec::new(),
        }
    }

    pub fn contains(&self, key: i32) -> bool {
        let mut at = self.root;
        while at != NONE {
            let node = &self.nodes[at];
            at = match key.cmp(&node.key) {
                Ordering::Equal => return true,
                Ordering::Less => node.kids[0],
                Ordering::Greater => node.kids[1],
            };
        }
        false
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        let (mut up, mut side, mut at) = (NONE, 0, self.root);
        let mut depth = 1;
        while at != NONE {
            let next = match key.cmp(&self.nodes[at].key) {
                Ordering::Equal => return false,
                Ordering::Less => 0,
                Ordering::Greater => 1,
            };
            (up, side, at) = (at, next, self.nodes[at].kids[next]);
            depth += 1;
        }
        let new = self.place(key);
        self.hang(up, side, new);
        // Najmanja moguća visina je broj binarnih cifara broja ključeva.
        let count = self.nodes.0.len() - self.free.len();
        let lowest = (usize::BITS - count.leading_zeros()) as usize;
        if depth > 2 * lowest {
            self.rebuild();
        }
        true
    }

    /// Svi ključevi po redu, pa novo stablo najmanje visine.
    fn rebuild(&mut self) {
        let keys = self.to_vec();
        self.nodes.0.clear();
        self.free.clear();
        self.root = self.plant(&keys);
    }

    /// Srednji ključ je koren, a polovine su njegova deca.
    fn plant(&mut self, keys: &[i32]) -> u32 {
        if keys.is_empty() {
            return NONE;
        }
        let mid = keys.len() / 2;
        let at = self.place(keys[mid]);
        let left = self.plant(&keys[..mid]);
        let right = self.plant(&keys[mid + 1..]);
        self.nodes[at].kids = [left, right];
        at
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        // Mesto na kome piše ko je trenutni čvor: roditelj i strana.
        let (mut up, mut side, mut at) = (NONE, 0, self.root);
        loop {
            if at == NONE {
                return false;
            }
            let next = match key.cmp(&self.nodes[at].key) {
                Ordering::Equal => break,
                Ordering::Less => 0,
                Ordering::Greater => 1,
            };
            (up, side, at) = (at, next, self.nodes[at].kids[next]);
        }
        if !self.nodes[at].kids.contains(&NONE) {
            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a briše se
            // njegov čvor. On nema levo dete.
            let goal = at;
            (up, side, at) = (at, 1, self.nodes[at].kids[1]);
            while self.nodes[at].kids[0] != NONE {
                (up, side, at) = (at, 0, self.nodes[at].kids[0]);
            }
            self.nodes[goal].key = self.nodes[at].key;
        }
        // Ostalo je najviše jedno dete, i ono dolazi na mesto obrisanog.
        let [left, right] = self.nodes[at].kids;
        self.hang(up, side, if left == NONE { right } else { left });
        self.free.push(at);
        true
    }

    /// Dete roditelja `up` na strani `side` postaje `at`.
    fn hang(&mut self, up: u32, side: usize, at: u32) {
        if up == NONE {
            self.root = at;
        } else {
            self.nodes[up].kids[side] = at;
        }
    }

    /// Nov čvor, na mestu nekog obrisanog ako takvo postoji.
    fn place(&mut self, key: i32) -> u32 {
        let node = Node {
            key,
            kids: [NONE; 2],
        };
        if let Some(at) = self.free.pop() {
            self.nodes[at] = node;
            return at;
        }
        self.nodes.0.push(node);
        (self.nodes.0.len() - 1) as u32
    }

    /// Ključevi od najmanjeg do najvećeg. Bez rekurzije, jer stablo sme da
    /// bude duboko koliko ima ključeva.
    pub fn to_vec(&self) -> Vec<i32> {
        let (mut keys, mut waiting) = (Vec::new(), Vec::new());
        let mut at = self.root;
        loop {
            while at != NONE {
                waiting.push(at);
                at = self.nodes[at].kids[0];
            }
            let Some(next) = waiting.pop() else {
                return keys;
            };
            keys.push(self.nodes[next].key);
            at = self.nodes[next].kids[1];
        }
    }

    /// Broj čvorova na najdužem putu od korena nadole.
    pub fn height(&self) -> usize {
        let (mut best, mut waiting) = (0, vec![(self.root, 1)]);
        while let Some((at, depth)) = waiting.pop() {
            if at != NONE {
                best = best.max(depth);
                let [left, right] = self.nodes[at].kids;
                waiting.extend([(left, depth + 1), (right, depth + 1)]);
            }
        }
        best
    }
}

impl Default for RebuiltTree {
    fn default() -> Self {
        Self::new()
    }
}
