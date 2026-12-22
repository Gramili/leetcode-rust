//! Binarno stablo pretrage bez uravnotežavanja; čvorovi su u jednom `Vec`.
use std::cmp::Ordering;

/// Redni broj koji ne vodi nikud: deteta nema.
const NONE: u32 = u32::MAX;

struct Node {
    key: i32,
    /// Levo su manji ključevi, desno veći.
    kids: [u32; 2],
}

/// Koren je uvek čvor 0: prvi ključ ostaje na vrhu zauvek.
#[derive(Default)]
pub struct SearchTree {
    nodes: Vec<Node>,
}

impl SearchTree {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn contains(&self, key: i32) -> bool {
        let mut at = if self.nodes.is_empty() { NONE } else { 0 };
        while at != NONE {
            let node = &self.nodes[at as usize];
            // Jedno poređenje bira stranu, i druga se više ne gleda.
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
        let new = self.nodes.len() as u32;
        let mut at = 0;
        // Isti put kao u pretrazi, do praznog mesta.
        while let Some(node) = self.nodes.get_mut(at as usize) {
            let side = match key.cmp(&node.key) {
                Ordering::Equal => return false,
                Ordering::Less => 0,
                Ordering::Greater => 1,
            };
            at = node.kids[side];
            if at == NONE {
                // Novi čvor je uvek list. Niko drugi se ne pomera, pa oblik
                // stabla zavisi samo od redosleda dodavanja.
                node.kids[side] = new;
                break;
            }
        }
        self.nodes.push(Node {
            key,
            kids: [NONE; 2],
        });
        true
    }

    /// Ključevi od najmanjeg do najvećeg. Bez rekurzije: u lošem redosledu
    /// stablo je duboko koliko ima ključeva, pa bi se stack prepunio.
    pub fn to_vec(&self) -> Vec<i32> {
        let mut keys = Vec::with_capacity(self.nodes.len());
        let mut waiting = Vec::new();
        let mut at = if self.nodes.is_empty() { NONE } else { 0 };
        loop {
            while at != NONE {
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

    /// Broj čvorova na najdužem putu od korena nadole.
    pub fn height(&self) -> usize {
        // Dete je uvek dodato posle roditelja, pa je jedan prolaz dovoljan.
        let mut depth = vec![1; self.nodes.len()];
        for (at, node) in self.nodes.iter().enumerate() {
            for kid in node.kids.into_iter().filter(|&kid| kid != NONE) {
                depth[kid as usize] = depth[at] + 1;
            }
        }
        depth.into_iter().max().unwrap_or(0)
    }
}
