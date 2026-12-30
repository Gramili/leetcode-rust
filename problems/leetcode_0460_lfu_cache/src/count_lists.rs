//! Za svaki broj korišćenja po jedna lista, od najdavnije korišćenog ka
//! najskorijem, i zapamćen najmanji broj. Veze su indeksi u jednom nizu.
use std::collections::HashMap;

struct Entry {
    key: i32,
    value: i32,
    count: usize,
}

#[derive(Clone, Copy)]
struct Link {
    prev: usize,
    next: usize,
}

pub struct LFUCache {
    // Ključ -> njegovo mesto u nizu entries.
    map: HashMap<i32, usize>,
    entries: Vec<Entry>,
    // Prvih capacity veza pripada ključevima, na istim mestima kao u
    // entries. Iza njih su čuvari: links[capacity + c] je čuvar liste za
    // broj c. Lista je krug kroz svog čuvara; prazna je kad on pokazuje
    // sam na sebe.
    links: Vec<Link>,
    // Najmanji broj korišćenja među ključevima u kešu.
    min: usize,
    capacity: usize,
}

impl LFUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        // Čuvari za 0 i 1. Lista za 0 je uvek prazna, a stoji tu da bi
        // čuvar broja c bio baš na mestu capacity + c.
        let alone = |at| Link { prev: at, next: at };
        LFUCache {
            map: HashMap::with_capacity(capacity),
            entries: Vec::with_capacity(capacity),
            links: (0..capacity + 2).map(alone).collect(),
            min: 1,
            capacity,
        }
    }

    pub fn get(&mut self, key: i32) -> i32 {
        let Some(&at) = self.map.get(&key) else {
            return -1;
        };
        self.touch(at);
        self.entries[at].value
    }

    pub fn put(&mut self, key: i32, value: i32) {
        if self.capacity == 0 {
            return;
        }
        if let Some(&at) = self.map.get(&key) {
            // Upis u postojeći ključ je korišćenje; niko ne izlazi.
            self.entries[at].value = value;
            self.touch(at);
            return;
        }
        let count = 1;
        let entry = Entry { key, value, count };
        let at = if self.entries.len() < self.capacity {
            self.entries.push(entry);
            self.entries.len() - 1
        } else {
            // Prvi iza čuvara najmanje liste: najređe korišćen, a među
            // takvima najdavnije. Nov ključ preuzima njegovo mesto.
            let worst = self.links[self.capacity + self.min].next;
            self.unlink(worst);
            self.map.remove(&self.entries[worst].key);
            self.entries[worst] = entry;
            worst
        };
        self.map.insert(key, at);
        self.push_back(at, count);
        // Nov ključ ima broj 1, a manjeg od toga nema.
        self.min = 1;
    }

    // Jedno korišćenje: iz liste za c, na kraj liste za c + 1.
    fn touch(&mut self, at: usize) {
        let count = self.entries[at].count;
        self.unlink(at);
        let guard = self.capacity + count;
        let is_empty = self.links[guard].next == guard;
        if count == self.min && is_empty {
            // Otišao je poslednji sa najmanjim brojem, i to u prvu
            // sledeću listu, pa je ona sada najmanja.
            self.min += 1;
        }
        self.entries[at].count = count + 1;
        self.push_back(at, count + 1);
    }

    // Susedi se povežu jedan sa drugim.
    fn unlink(&mut self, at: usize) {
        let Link { prev, next } = self.links[at];
        self.links[prev].next = next;
        self.links[next].prev = prev;
    }

    // Na kraj liste, odmah pred čuvara: najskorije korišćen.
    fn push_back(&mut self, at: usize, count: usize) {
        let guard = self.capacity + count;
        if guard == self.links.len() {
            // Brojevi rastu za jedan, pa nedostaje najviše jedan čuvar.
            let (prev, next) = (guard, guard);
            self.links.push(Link { prev, next });
        }
        let last = self.links[guard].prev;
        self.links[at] = Link {
            prev: last,
            next: guard,
        };
        self.links[last].next = at;
        self.links[guard].prev = at;
    }
}
