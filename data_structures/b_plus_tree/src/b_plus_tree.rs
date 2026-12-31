//! B+ stablo: svi zapisi su u listovima, a listovi su povezani u niz.
/// Čvor iznad listova: samo putokazi, bez ijednog zapisa.
struct Inner<const M: usize> {
    len: usize,
    /// Dete `i` ima ključeve od `keys[i - 1]` do ispod `keys[i]`.
    keys: [u32; M],
    kids: [u32; M],
}

/// List: do `M` zapisa po redu, i broj sledećeg lista.
struct Leaf<const M: usize> {
    len: usize,
    keys: [u32; M],
    values: [u64; M],
    next: u32,
}

/// Iza poslednjeg lista nema nikoga.
const END: u32 = u32::MAX;

impl<const M: usize> Inner<M> {
    /// Broj putokaza koji nisu veći od ključa, dakle redni broj deteta.
    fn slot(&self, key: u32) -> usize {
        self.keys[..self.len].iter().filter(|&&k| k <= key).count()
    }
}

impl<const M: usize> Leaf<M> {
    /// Mesto prvog zapisa čiji ključ nije manji od traženog.
    fn slot(&self, key: u32) -> usize {
        self.keys[..self.len].iter().filter(|&&k| k < key).count()
    }

    fn has(&self, slot: usize, key: u32) -> bool {
        slot < self.len && self.keys[slot] == key
    }
}

pub struct BPlusTree<const M: usize> {
    inner: Vec<Inner<M>>,
    leaves: Vec<Leaf<M>>,
    root: u32,
    /// Broj nivoa putokaza. Kad je nula, koren je list.
    height: u32,
}

impl<const M: usize> BPlusTree<M> {
    pub fn new() -> Self {
        const { assert!(M >= 4 && M & 1 == 0) };
        let first = Leaf {
            len: 0,
            keys: [0; M],
            values: [0; M],
            next: END,
        };
        BPlusTree {
            inner: Vec::new(),
            leaves: vec![first],
            root: 0,
            height: 0,
        }
    }

    /// List u kom bi ključ morao da bude.
    fn leaf_of(&self, key: u32) -> u32 {
        let mut at = self.root;
        // Uvek isti broj koraka: ranije nema šta da se nađe.
        for _ in 0..self.height {
            let node = &self.inner[at as usize];
            at = node.kids[node.slot(key)];
        }
        at
    }

    pub fn get(&self, key: u32) -> Option<u64> {
        let leaf = &self.leaves[self.leaf_of(key) as usize];
        let slot = leaf.slot(key);
        leaf.has(slot, key).then(|| leaf.values[slot])
    }

    /// `level` je broj nivoa putokaza ispod čvora; nula znači list.
    fn full(&self, at: u32, level: u32) -> bool {
        match level {
            0 => self.leaves[at as usize].len == M,
            _ => self.inner[at as usize].len == M - 1,
        }
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {
        if self.full(self.root, self.height) {
            // Nov koren iznad starog, kao i u B-stablu.
            let mut kids = [0; M];
            kids[0] = self.root;
            let (len, keys) = (0, [0; M]);
            self.inner.push(Inner { len, keys, kids });
            self.root = (self.inner.len() - 1) as u32;
            self.split(self.root, 0, self.height);
            self.height += 1;
        }
        let mut at = self.root;
        for level in (0..self.height).rev() {
            let mut slot = self.inner[at as usize].slot(key);
            if self.full(self.inner[at as usize].kids[slot], level) {
                self.split(at, slot, level);
                // Stigao je nov putokaz, pa se strana bira ponovo.
                slot = self.inner[at as usize].slot(key);
            }
            at = self.inner[at as usize].kids[slot];
        }
        let leaf = &mut self.leaves[at as usize];
        let slot = leaf.slot(key);
        if leaf.has(slot, key) {
            let old = &mut leaf.values[slot];
            return Some(std::mem::replace(old, value));
        }
        leaf.keys.copy_within(slot..leaf.len, slot + 1);
        leaf.values.copy_within(slot..leaf.len, slot + 1);
        leaf.keys[slot] = key;
        leaf.values[slot] = value;
        leaf.len += 1;
        None
    }

    /// Puno dete na mestu `slot` postaje dva, a roditelj dobija putokaz.
    fn split(&mut self, parent: u32, slot: usize, level: u32) {
        let kid = self.inner[parent as usize].kids[slot];
        let (up, right) = match level {
            0 => self.split_leaf(kid),
            _ => self.split_inner(kid),
        };
        let node = &mut self.inner[parent as usize];
        node.keys.copy_within(slot..node.len, slot + 1);
        node.kids.copy_within(slot + 1..=node.len, slot + 2);
        node.keys[slot] = up;
        node.kids[slot + 1] = right;
        node.len += 1;
    }

    /// Ključ koji ide gore se prepisuje: zapis ostaje u desnom listu.
    fn split_leaf(&mut self, at: u32) -> (u32, u32) {
        let (half, new) = (M / 2, self.leaves.len() as u32);
        let left = &mut self.leaves[at as usize];
        let (mut keys, mut values) = ([0; M], [0; M]);
        keys[..half].copy_from_slice(&left.keys[half..]);
        values[..half].copy_from_slice(&left.values[half..]);
        left.len = half;
        // Nov list se umetne u niz listova, odmah iza levog.
        let next = std::mem::replace(&mut left.next, new);
        self.leaves.push(Leaf {
            len: half,
            keys,
            values,
            next,
        });
        (keys[0], new)
    }

    /// Ovde se srednji ključ premešta: putokaz ne treba na dva mesta.
    fn split_inner(&mut self, at: u32) -> (u32, u32) {
        let (half, new) = (M / 2, self.inner.len() as u32);
        let left = &mut self.inner[at as usize];
        let (mut keys, mut kids) = ([0; M], [0; M]);
        keys[..half - 1].copy_from_slice(&left.keys[half..M - 1]);
        kids[..half].copy_from_slice(&left.kids[half..]);
        left.len = half - 1;
        let up = left.keys[half - 1];
        let len = half - 1;
        self.inner.push(Inner { len, keys, kids });
        (up, new)
    }

    /// Briše samo u listu. Listovi se ne spajaju, pa neki ostane i prazan.
    pub fn remove(&mut self, key: u32) -> Option<u64> {
        let at = self.leaf_of(key);
        let leaf = &mut self.leaves[at as usize];
        let slot = leaf.slot(key);
        if !leaf.has(slot, key) {
            return None;
        }
        let old = leaf.values[slot];
        leaf.keys.copy_within(slot + 1..leaf.len, slot);
        leaf.values.copy_within(slot + 1..leaf.len, slot);
        leaf.len -= 1;
        Some(old)
    }

    /// Svi zapisi sa ključem od `from` do `to`, uključujući oba.
    pub fn range(&self, from: u32, to: u32) -> Range<'_, M> {
        // Kroz stablo se prolazi jednom, samo do prvog lista.
        let leaf = &self.leaves[self.leaf_of(from) as usize];
        Range {
            leaves: &self.leaves,
            leaf,
            slot: leaf.slot(from),
            to,
        }
    }

    /// Ključevi po nivoima, listovi poslednji; za proveru oblika.
    pub fn levels(&self) -> Vec<Vec<&[u32]>> {
        let (mut levels, mut row) = (Vec::new(), vec![self.root]);
        for _ in 0..self.height {
            let find = |&at: &u32| &self.inner[at as usize];
            let nodes: Vec<_> = row.iter().map(find).collect();
            levels.push(nodes.iter().map(|n| &n.keys[..n.len]).collect());
            let kids = nodes.iter().flat_map(|n| &n.kids[..=n.len]);
            row = kids.copied().collect();
        }
        let leaves = row.iter().map(|&at| &self.leaves[at as usize]);
        levels.push(leaves.map(|leaf| &leaf.keys[..leaf.len]).collect());
        levels
    }
}

/// Mesto u obilasku su samo dva podatka: koji list, i koji zapis u njemu.
pub struct Range<'a, const M: usize> {
    leaves: &'a [Leaf<M>],
    leaf: &'a Leaf<M>,
    slot: usize,
    to: u32,
}

impl<const M: usize> Iterator for Range<'_, M> {
    type Item = (u32, u64);

    fn next(&mut self) -> Option<(u32, u64)> {
        while self.slot == self.leaf.len {
            // List je potrošen. Sledeći se zna bez povratka naviše.
            self.leaf = self.leaves.get(self.leaf.next as usize)?;
            self.slot = 0;
        }
        let key = self.leaf.keys[self.slot];
        if key > self.to {
            return None;
        }
        let value = self.leaf.values[self.slot];
        self.slot += 1;
        Some((key, value))
    }
}

impl<const M: usize> Default for BPlusTree<M> {
    fn default() -> Self {
        Self::new()
    }
}
