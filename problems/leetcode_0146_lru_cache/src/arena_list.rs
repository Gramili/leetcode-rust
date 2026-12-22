//! HashMap ključ -> mesto u nizu, i dvostruko povezana lista čvorova u tom
//! nizu. Veze su indeksi, a ne pokazivači, pa je sve O(1) i bez Rc.
use std::collections::HashMap;

// Čvor liste; prev i next su indeksi u nizu nodes.
struct Node {
    key: i32,
    value: i32,
    prev: usize,
    next: usize,
}

pub struct LRUCache {
    // Ključ -> indeks njegovog čvora u nizu nodes.
    map: HashMap<i32, usize>,
    // nodes[0] je čuvar. Lista je zatvorena u krug: posle čuvara je
    // najdavnije korišćen čvor, a pred njim najskorije korišćen.
    nodes: Vec<Node>,
    capacity: usize,
}

impl LRUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        let mut nodes = Vec::with_capacity(capacity + 1);
        let guard = Node {
            key: 0,
            value: 0,
            prev: 0,
            next: 0,
        };
        nodes.push(guard);
        LRUCache {
            map: HashMap::with_capacity(capacity),
            nodes,
            capacity,
        }
    }

    // Vadi čvor iz liste: njegove komšije se povežu jedna sa drugom.
    fn unlink(&mut self, at: usize) {
        let (prev, next) = (self.nodes[at].prev, self.nodes[at].next);
        self.nodes[prev].next = next;
        self.nodes[next].prev = prev;
    }

    // Ubacuje čvor na kraj, odmah pred čuvara: sada je najskoriji.
    fn push_back(&mut self, at: usize) {
        let newest = self.nodes[0].prev;
        self.nodes[at].prev = newest;
        self.nodes[at].next = 0;
        self.nodes[newest].next = at;
        self.nodes[0].prev = at;
    }

    pub fn get(&mut self, key: i32) -> i32 {
        let Some(&at) = self.map.get(&key) else {
            return -1;
        };
        self.unlink(at);
        self.push_back(at);
        self.nodes[at].value
    }

    pub fn put(&mut self, key: i32, value: i32) {
        if let Some(&at) = self.map.get(&key) {
            // Postojeći ključ: nova vrednost, i čvor ide na kraj.
            self.nodes[at].value = value;
            self.unlink(at);
            self.push_back(at);
            return;
        }
        let at = if self.nodes.len() <= self.capacity {
            // Ima neiskorišćenih mesta: nov čvor ide na kraj niza.
            self.nodes.push(Node {
                key,
                value,
                prev: 0,
                next: 0,
            });
            self.nodes.len() - 1
        } else {
            // Pun keš: mesto najdavnije korišćenog čvora se preuzima.
            let oldest = self.nodes[0].next;
            self.unlink(oldest);
            self.map.remove(&self.nodes[oldest].key);
            self.nodes[oldest].key = key;
            self.nodes[oldest].value = value;
            oldest
        };
        self.map.insert(key, at);
        self.push_back(at);
    }
}
