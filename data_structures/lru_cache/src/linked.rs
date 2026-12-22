use std::collections::HashMap;

/// Čvor liste. Veze su mesta u nizu, a ne pokazivači.
struct Node {
    key: u64,
    value: u64,
    older: u32,
    newer: u32,
}

/// Mapa kaže gde je čvor, a lista kojim su redom korišćeni.
pub struct Cache {
    map: HashMap<u64, u32>,
    /// Mesto 0 je čuvar: `older` mu je najnoviji, `newer` najstariji.
    nodes: Vec<Node>,
    capacity: usize,
}

impl Cache {
    pub fn new(capacity: usize) -> Cache {
        assert!(capacity > 0 && capacity < u32::MAX as usize);
        let mut nodes = Vec::with_capacity(capacity + 1);
        nodes.push(Node {
            key: 0,
            value: 0,
            older: 0,
            newer: 0,
        });
        Cache {
            map: HashMap::with_capacity(capacity),
            nodes,
            capacity,
        }
    }

    pub fn len(&self) -> usize {
        self.map.len()
    }

    pub fn is_empty(&self) -> bool {
        self.map.is_empty()
    }

    /// Susedi se povežu preko čvora koji izlazi.
    fn unlink(&mut self, at: u32) {
        let Node { older, newer, .. } = self.nodes[at as usize];
        self.nodes[older as usize].newer = newer;
        self.nodes[newer as usize].older = older;
    }

    /// Čvor dolazi između čuvara i dosadašnjeg najnovijeg.
    fn link_newest(&mut self, at: u32) {
        let newest = self.nodes[0].older;
        self.nodes[at as usize].older = newest;
        self.nodes[at as usize].newer = 0;
        self.nodes[newest as usize].newer = at;
        self.nodes[0].older = at;
    }

    pub fn get(&mut self, key: u64) -> Option<u64> {
        let at = *self.map.get(&key)?;
        self.unlink(at);
        self.link_newest(at);
        Some(self.nodes[at as usize].value)
    }

    /// Vraća par koji je izbačen, ako je keš bio pun.
    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {
        if let Some(&at) = self.map.get(&key) {
            self.nodes[at as usize].value = value;
            self.unlink(at);
            self.link_newest(at);
            return None;
        }
        let (at, oldest) = if self.map.len() == self.capacity {
            // Najstariji je odmah iza čuvara. Njegovo mesto dobija novi.
            let at = self.nodes[0].newer;
            self.unlink(at);
            let node = &mut self.nodes[at as usize];
            let oldest = (node.key, node.value);
            (node.key, node.value) = (key, value);
            self.map.remove(&oldest.0);
            (at, Some(oldest))
        } else {
            self.nodes.push(Node {
                key,
                value,
                older: 0,
                newer: 0,
            });
            (self.nodes.len() as u32 - 1, None)
        };
        self.map.insert(key, at);
        self.link_newest(at);
        oldest
    }

    /// Ključevi od najstarijeg ka poslednjem korišćenom.
    pub fn keys(&self) -> Vec<u64> {
        let mut keys = Vec::with_capacity(self.len());
        let mut at = self.nodes[0].newer;
        while at != 0 {
            let node = &self.nodes[at as usize];
            // Veza nazad mora da vodi tamo odakle se došlo.
            debug_assert_eq!(self.nodes[node.older as usize].newer, at);
            debug_assert_eq!(self.map[&node.key], at);
            keys.push(node.key);
            at = node.newer;
        }
        keys
    }
}
