//! B-stablo: široki čvorovi koji se dele kad se napune.
/// Čvor sa najviše `M` dece i `M - 1` ključeva. `M` je paran, bar 4.
struct Node<const M: usize> {
    /// Popunjeno je samo prvih `len` ključeva.
    len: usize,
    leaf: bool,
    /// Ključevi su jedan do drugog, pa jedno čitanje memorije donese više.
    keys: [i32; M],
    /// Dete `i` ima ključeve između `keys[i - 1]` i `keys[i]`.
    kids: [u32; M],
}

impl<const M: usize> Node<M> {
    fn new(leaf: bool) -> Self {
        Node {
            len: 0,
            leaf,
            keys: [0; M],
            kids: [0; M],
        }
    }

    /// Mesto prvog ključa koji nije manji od traženog; to je i redni broj
    /// deteta u koje se silazi.
    fn slot(&self, key: i32) -> usize {
        // Prebroje se svi, bez prekida: nema grananja koje procesor pogađa.
        self.keys[..self.len].iter().filter(|&&k| k < key).count()
    }

    fn has(&self, slot: usize, key: i32) -> bool {
        slot < self.len && self.keys[slot] == key
    }

    /// Upis ključa; pomera se najviše `M - 2` suseda iz istog čvora.
    fn put(&mut self, slot: usize, key: i32) {
        self.keys.copy_within(slot..self.len, slot + 1);
        self.keys[slot] = key;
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

    fn full(&self, at: u32) -> bool {
        self.nodes[at as usize].len == M - 1
    }

    pub fn contains(&self, key: i32) -> bool {
        let mut node = &self.nodes[self.root as usize];
        loop {
            let slot = node.slot(key);
            if node.has(slot, key) {
                return true;
            }
            if node.leaf {
                return false;
            }
            node = &self.nodes[node.kids[slot] as usize];
        }
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        if self.full(self.root) {
            // Jedino mesto na kom stablo postaje više: novi koren, iznad
            // starog. Zato su svi listovi uvek na istoj dubini.
            let mut root = Node::new(false);
            root.kids[0] = self.root;
            self.nodes.push(root);
            self.root = (self.nodes.len() - 1) as u32;
            self.split(self.root, 0);
        }
        let mut at = self.root;
        loop {
            let node = &mut self.nodes[at as usize];
            let mut slot = node.slot(key);
            if node.has(slot, key) {
                return false;
            }
            if node.leaf {
                // U listu sigurno ima mesta, jer se pun ne preskače.
                node.put(slot, key);
                return true;
            }
            let kid = node.kids[slot];
            if self.full(kid) {
                // Deli se pre silaska, pa povratak naviše nikad ne treba.
                self.split(at, slot);
                let up = self.nodes[at as usize].keys[slot];
                if key == up {
                    return false;
                }
                // Srednji ključ je sada ovde, i on bira jednu od polovina.
                slot += usize::from(key > up);
            }
            at = self.nodes[at as usize].kids[slot];
        }
    }

    /// Puno dete na mestu `slot` postaje dva čvora sa po `M / 2 - 1`
    /// ključeva, a srednji ključ prelazi u roditelja.
    fn split(&mut self, parent: u32, slot: usize) {
        let right = self.nodes.len() as u32;
        let left = self.nodes[parent as usize].kids[slot] as usize;
        let (half, left) = (M / 2, &mut self.nodes[left]);
        let mut node = Node::new(left.leaf);
        node.keys[..half - 1].copy_from_slice(&left.keys[half..M - 1]);
        node.kids[..half].copy_from_slice(&left.kids[half..]);
        node.len = half - 1;
        left.len = half - 1;
        let up = left.keys[half - 1];
        self.nodes.push(node);
        // Roditelj nije pun: to je provereno pre nego što se u njega ušlo.
        let parent = &mut self.nodes[parent as usize];
        parent.kids.copy_within(slot + 1..=parent.len, slot + 2);
        parent.kids[slot + 1] = right;
        parent.put(slot, up);
    }

    /// Ključevi od najmanjeg do najvećeg.
    pub fn to_vec(&self) -> Vec<i32> {
        // Rekurzija je ovde bezbedna: dubina je visina, a ona je mala.
        fn walk<const M: usize>(
            tree: &BTree<M>,
            at: u32,
            // Spisak se dopunjava usput.
            keys: &mut Vec<i32>,
        ) {
            let node = &tree.nodes[at as usize];
            for i in 0..=node.len {
                if !node.leaf {
                    walk(tree, node.kids[i], keys);
                }
                if i < node.len {
                    keys.push(node.keys[i]);
                }
            }
        }
        let mut keys = Vec::new();
        walk(self, self.root, &mut keys);
        keys
    }

    /// Ključevi po nivoima, svaki čvor za sebe; za crtež i proveru oblika.
    pub fn levels(&self) -> Vec<Vec<&[i32]>> {
        let (mut levels, mut row) = (Vec::new(), vec![self.root]);
        while !row.is_empty() {
            let find = |&at: &u32| &self.nodes[at as usize];
            let nodes: Vec<_> = row.iter().map(find).collect();
            levels.push(nodes.iter().map(|n| &n.keys[..n.len]).collect());
            let inner = nodes.iter().filter(|n| !n.leaf);
            row = inner.flat_map(|n| n.kids[..=n.len].to_vec()).collect();
        }
        levels
    }
}

impl<const M: usize> Default for BTree<M> {
    fn default() -> Self {
        Self::new()
    }
}
