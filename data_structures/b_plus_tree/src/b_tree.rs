//! B-stablo sa vrednostima: zapis stoji uz ključ, u listu ili iznad njega.
/// Čvor sa najviše `M` dece i `M - 1` zapisa. `M` je paran, bar 4.
struct Node<const M: usize> {
    len: usize,
    leaf: bool,
    keys: [u32; M],
    /// Vrednosti su u svakom čvoru, i u onima iznad listova.
    values: [u64; M],
    kids: [u32; M],
}

impl<const M: usize> Node<M> {
    fn new(leaf: bool) -> Self {
        Node {
            len: 0,
            leaf,
            keys: [0; M],
            values: [0; M],
            kids: [0; M],
        }
    }

    /// Koliko ključeva je manje; to je i redni broj deteta za silazak.
    fn slot(&self, key: u32) -> usize {
        self.keys[..self.len].iter().filter(|&&k| k < key).count()
    }

    fn has(&self, slot: usize, key: u32) -> bool {
        slot < self.len && self.keys[slot] == key
    }

    fn put(&mut self, slot: usize, key: u32, value: u64) {
        self.keys.copy_within(slot..self.len, slot + 1);
        self.values.copy_within(slot..self.len, slot + 1);
        self.keys[slot] = key;
        self.values[slot] = value;
        self.len += 1;
    }
}

pub struct BTree<const M: usize> {
    nodes: Vec<Node<M>>,
    root: u32,
}

impl<const M: usize> BTree<M> {
    pub fn new() -> Self {
        const { assert!(M >= 4 && M & 1 == 0) };
        BTree {
            nodes: vec![Node::new(true)],
            root: 0,
        }
    }

    pub fn get(&self, key: u32) -> Option<u64> {
        let mut node = &self.nodes[self.root as usize];
        loop {
            let slot = node.slot(key);
            if node.has(slot, key) {
                // Zapis može da se nađe i pre lista.
                return Some(node.values[slot]);
            }
            if node.leaf {
                return None;
            }
            node = &self.nodes[node.kids[slot] as usize];
        }
    }

    fn full(&self, at: u32) -> bool {
        self.nodes[at as usize].len == M - 1
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {
        if self.full(self.root) {
            let mut root = Node::new(false);
            root.kids[0] = self.root;
            self.nodes.push(root);
            self.root = (self.nodes.len() - 1) as u32;
            self.split(self.root, 0);
        }
        let mut at = self.root;
        loop {
            let node = &mut self.nodes[at as usize];
            let slot = node.slot(key);
            if node.has(slot, key) {
                let old = &mut node.values[slot];
                return Some(std::mem::replace(old, value));
            }
            if node.leaf {
                node.put(slot, key, value);
                return None;
            }
            let kid = node.kids[slot];
            if self.full(kid) {
                // Isti čvor se gleda ponovo: sada ima jedan zapis više.
                self.split(at, slot);
            } else {
                at = kid;
            }
        }
    }

    /// Puno dete se deli, a srednji zapis, ceo, prelazi u roditelja.
    fn split(&mut self, parent: u32, slot: usize) {
        let right = self.nodes.len() as u32;
        let left = self.nodes[parent as usize].kids[slot] as usize;
        let (half, left) = (M / 2, &mut self.nodes[left]);
        let mut node = Node::new(left.leaf);
        let rest = half..M - 1;
        node.keys[..half - 1].copy_from_slice(&left.keys[rest.clone()]);
        node.values[..half - 1].copy_from_slice(&left.values[rest]);
        node.kids[..half].copy_from_slice(&left.kids[half..]);
        node.len = half - 1;
        left.len = half - 1;
        let (key, value) = (left.keys[half - 1], left.values[half - 1]);
        self.nodes.push(node);
        let parent = &mut self.nodes[parent as usize];
        parent.kids.copy_within(slot + 1..=parent.len, slot + 2);
        parent.kids[slot + 1] = right;
        parent.put(slot, key, value);
    }

    /// Svi zapisi sa ključem od `from` do `to`, uključujući oba.
    pub fn range(&self, from: u32, to: u32) -> Range<'_, M> {
        let (mut path, mut at) = (Vec::new(), self.root);
        loop {
            let node = &self.nodes[at as usize];
            let slot = node.slot(from);
            // Pamti se svaki čvor na putu, jer se kroz njega vraća.
            path.push((at, slot));
            if node.leaf || node.has(slot, from) {
                return Range {
                    tree: self,
                    path,
                    to,
                };
            }
            at = node.kids[slot];
        }
    }
}

/// Obilazak po redu: ceo put od korena, i dokle se stiglo u svakom čvoru.
pub struct Range<'a, const M: usize> {
    tree: &'a BTree<M>,
    path: Vec<(u32, usize)>,
    to: u32,
}

impl<const M: usize> Iterator for Range<'_, M> {
    type Item = (u32, u64);

    fn next(&mut self) -> Option<(u32, u64)> {
        loop {
            let (at, slot) = self.path.last_mut()?;
            let node = &self.tree.nodes[*at as usize];
            if *slot == node.len {
                // Čvor je potrošen, a ko je sledeći zna samo roditelj.
                self.path.pop();
                continue;
            }
            let item = (node.keys[*slot], node.values[*slot]);
            if item.0 > self.to {
                return None;
            }
            *slot += 1;
            if !node.leaf {
                // Sledeći po redu je na dnu, skroz levo ispod deteta.
                let mut kid = node.kids[*slot];
                self.path.push((kid, 0));
                while !self.tree.nodes[kid as usize].leaf {
                    kid = self.tree.nodes[kid as usize].kids[0];
                    self.path.push((kid, 0));
                }
            }
            return Some(item);
        }
    }
}

impl<const M: usize> Default for BTree<M> {
    fn default() -> Self {
        Self::new()
    }
}
