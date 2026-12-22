//! Crveno-crno stablo: posle svake izmene popravi se samo okolina puta,
//! prebojavanjem i sa najviše tri rotacije.
use std::cmp::Ordering;
use std::ops::{Index, IndexMut};

/// Čvor 0 ne nosi ključ, nego stoji umesto svakog deteta kog nema. Crn je.
const NONE: u32 = 0;

pub(crate) struct Node {
    pub(crate) key: i32,
    /// Levo su manji ključevi, desno veći.
    pub(crate) kids: [u32; 2],
    pub(crate) up: u32,
    pub(crate) red: bool,
}

/// Čvorovi u jednom nizu. Redni broj od četiri bajta umesto osam drži čvor
/// malim, a `nodes[at]` i dalje radi.
pub(crate) struct Nodes(pub(crate) Vec<Node>);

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

pub struct RedBlackTree {
    pub(crate) nodes: Nodes,
    pub(crate) root: u32,
    /// Mesta obrisanih čvorova, za ponovnu upotrebu.
    free: Vec<u32>,
}

impl RedBlackTree {
    pub fn new() -> Self {
        let nobody = Node {
            key: 0,
            kids: [NONE; 2],
            up: NONE,
            red: false,
        };
        Self {
            nodes: Nodes(vec![nobody]),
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
        while at != NONE {
            let next = match key.cmp(&self.nodes[at].key) {
                Ordering::Equal => return false,
                Ordering::Less => 0,
                Ordering::Greater => 1,
            };
            (up, side, at) = (at, next, self.nodes[at].kids[next]);
        }
        // Crven list ne menja broj crnih ni na jednom putu.
        let new = self.place(key);
        self.hang(up, side, new);
        self.fix_two_reds(new);
        true
    }

    /// Čvor `at` je crven. Ako mu je i roditelj, popravlja naviše.
    fn fix_two_reds(&mut self, mut at: u32) {
        while self.nodes[self.nodes[at].up].red {
            let mut up = self.nodes[at].up;
            // Crven roditelj nije koren, pa ima svog roditelja.
            let top = self.nodes[up].up;
            let side = self.side(up);
            let uncle = self.nodes[top].kids[1 - side];
            if self.nodes[uncle].red {
                // Crna boja vrha se spusti na oba deteta.
                self.nodes[up].red = false;
                self.nodes[uncle].red = false;
                self.nodes[top].red = true;
                at = top;
                continue;
            }
            if self.side(at) != side {
                // Unutrašnji unuk: prvo ga premesti na spoljnu stranu.
                self.rotate(up, side);
                up = at;
            }
            self.nodes[up].red = false;
            self.nodes[top].red = true;
            self.rotate(top, 1 - side);
            break;
        }
        self.nodes[self.root].red = false;
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        let mut at = self.root;
        loop {
            if at == NONE {
                return false;
            }
            let node = &self.nodes[at];
            if key == node.key {
                break;
            }
            at = node.kids[usize::from(key > node.key)];
        }
        if !self.nodes[at].kids.contains(&NONE) {
            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a briše se
            // njegov čvor. On nema levo dete.
            let goal = at;
            at = self.nodes[at].kids[1];
            while self.nodes[at].kids[0] != NONE {
                at = self.nodes[at].kids[0];
            }
            self.nodes[goal].key = self.nodes[at].key;
        }
        let [left, right] = self.nodes[at].kids;
        let kid = if left == NONE { right } else { left };
        let (up, side) = (self.nodes[at].up, self.side(at));
        self.hang(up, side, kid);
        if !self.nodes[at].red {
            // Svi putevi kroz `kid` sada imaju jedan crni čvor manje.
            self.fix_missing_black(kid);
        }
        self.free.push(at);
        true
    }

    /// Putevima kroz `at` fali jedan crni čvor. `at` sme da bude i `NONE`.
    fn fix_missing_black(&mut self, mut at: u32) {
        while at != self.root && !self.nodes[at].red {
            let up = self.nodes[at].up;
            let side = self.side(at);
            let mut other = self.nodes[up].kids[1 - side];
            if self.nodes[other].red {
                // Crven brat: posle rotacije je brat crn, a manjak isti.
                self.nodes[other].red = false;
                self.nodes[up].red = true;
                self.rotate(up, side);
                other = self.nodes[up].kids[1 - side];
            }
            let near = self.nodes[other].kids[side];
            let far = self.nodes[other].kids[1 - side];
            if !self.nodes[near].red && !self.nodes[far].red {
                // Brat nema šta da da: i on pocrveni, a manjak ide gore.
                self.nodes[other].red = true;
                at = up;
                continue;
            }
            if !self.nodes[far].red {
                // Crven je samo bliži bratanac: premesti ga na dalju.
                self.nodes[near].red = false;
                self.nodes[other].red = true;
                self.rotate(other, 1 - side);
                other = near;
            }
            // Dalji bratanac postaje crn i nadoknađuje čvor koji je prešao.
            let far = self.nodes[other].kids[1 - side];
            self.nodes[other].red = self.nodes[up].red;
            self.nodes[up].red = false;
            self.nodes[far].red = false;
            self.rotate(up, side);
            return;
        }
        // Crven čvor samo postane crn, i manjka više nema.
        self.nodes[at].red = false;
    }

    /// Čvor `low` silazi na stranu `side`, a dete sa druge strane se penje.
    fn rotate(&mut self, low: u32, side: usize) {
        let high = self.nodes[low].kids[1 - side];
        let middle = self.nodes[high].kids[side];
        let (up, place) = (self.nodes[low].up, self.side(low));
        self.hang(low, 1 - side, middle);
        self.hang(up, place, high);
        self.hang(high, side, low);
    }

    /// Na kojoj je strani svog roditelja.
    fn side(&self, at: u32) -> usize {
        usize::from(self.nodes[self.nodes[at].up].kids[1] == at)
    }

    /// Dete roditelja `up` na strani `side` postaje `at`, i zna za njega.
    fn hang(&mut self, up: u32, side: usize, at: u32) {
        self.nodes[at].up = up;
        if up == NONE {
            self.root = at;
        } else {
            self.nodes[up].kids[side] = at;
        }
    }

    /// Nov crven čvor, na mestu nekog obrisanog ako takvo postoji.
    fn place(&mut self, key: i32) -> u32 {
        let node = Node {
            key,
            kids: [NONE; 2],
            up: NONE,
            red: true,
        };
        if let Some(at) = self.free.pop() {
            self.nodes[at] = node;
            return at;
        }
        self.nodes.0.push(node);
        (self.nodes.0.len() - 1) as u32
    }

    /// Ključevi od najmanjeg do najvećeg.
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

impl Default for RedBlackTree {
    fn default() -> Self {
        Self::new()
    }
}
