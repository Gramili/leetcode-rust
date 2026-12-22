//! Uređena povezana lista sa rednim brojevima umesto pokazivača.
/// Redni broj koji ne vodi nikud: kraj liste.
const NONE: u32 = u32::MAX;
/// Čvor 0 nema svoj ključ. Stoji ispred svih, pa i prvi ima prethodnika.
const HEAD: u32 = 0;

struct Node {
    key: i32,
    next: u32,
}

pub struct SortedList {
    /// Svi čvorovi, redom kojim su dodavani.
    nodes: Vec<Node>,
    /// Prvo oslobođeno mesto; ostala su vezana kroz isto polje `next`.
    free: u32,
}

impl SortedList {
    pub fn new() -> Self {
        let head = Node {
            key: i32::MIN,
            next: NONE,
        };
        Self {
            nodes: vec![head],
            free: NONE,
        }
    }

    /// Poslednji čvor čiji je ključ manji od traženog.
    fn before(&self, key: i32) -> u32 {
        let mut at = HEAD;
        loop {
            let next = self.nodes[at as usize].next;
            // Uređena lista staje čim naiđe na ključ koji nije manji.
            if next == NONE || self.nodes[next as usize].key >= key {
                return at;
            }
            at = next;
        }
    }

    /// Čvor iza `at`, ako baš on nosi ovaj ključ.
    fn holder(&self, at: u32, key: i32) -> Option<u32> {
        let next = self.nodes[at as usize].next;
        let found = next != NONE && self.nodes[next as usize].key == key;
        found.then_some(next)
    }

    pub fn contains(&self, key: i32) -> bool {
        self.holder(self.before(key), key).is_some()
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        let at = self.before(key);
        if self.holder(at, key).is_some() {
            return false;
        }
        let next = self.nodes[at as usize].next;
        let node = Node { key, next };
        // Prvo mesto koje je brisanje oslobodilo, pa tek onda novo.
        let id = if self.free == NONE {
            self.nodes.push(node);
            (self.nodes.len() - 1) as u32
        } else {
            let id = self.free;
            self.free = self.nodes[id as usize].next;
            self.nodes[id as usize] = node;
            id
        };
        // Novi čvor već pokazuje dalje, pa lista ni u jednom trenutku nije
        // prekinuta.
        self.nodes[at as usize].next = id;
        true
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        let at = self.before(key);
        let Some(id) = self.holder(at, key) else {
            return false;
        };
        self.nodes[at as usize].next = self.nodes[id as usize].next;
        // Oslobođeni čvor ide na početak spiska slobodnih.
        self.nodes[id as usize].next = self.free;
        self.free = id;
        true
    }

    /// Ključevi od najmanjeg do najvećeg.
    pub fn iter(&self) -> impl Iterator<Item = i32> + '_ {
        let mut at = HEAD;
        std::iter::from_fn(move || {
            at = self.nodes[at as usize].next;
            (at != NONE).then(|| self.nodes[at as usize].key)
        })
    }
}

impl Default for SortedList {
    fn default() -> Self {
        Self::new()
    }
}
