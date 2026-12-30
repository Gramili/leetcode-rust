//! Brojači koji stalno rastu i padaju za jedan, a u svakom trenutku se zna
//! ko ima najviše, ko najmanje i ko je u prvih k.

use std::collections::HashMap;
use std::hash::Hash;

/// Ključevi stoje u nizu od najvećeg broja ka najmanjem. Isti brojevi čine
/// blok, pa je promena za jedan samo zamena sa ivicom bloka: O(1) u proseku.
///
/// Ključ čiji broj padne na nulu nestaje. Redosled među jednakima nije
/// određen i menja se. Ključ se čuva dvaput; za dugačak tekst uzmi `Rc<str>`.
#[derive(Debug, Clone)]
pub struct LiveCounts<K> {
    place: HashMap<K, usize>,
    /// Ključ i broj bloka kome pripada.
    order: Vec<(K, usize)>,
    blocks: Vec<Block>,
    free_blocks: Vec<usize>,
}

/// Mesta `start..end` u nizu `order` imaju broj `count`.
#[derive(Debug, Clone)]
struct Block {
    count: u64,
    start: usize,
    end: usize,
}

impl<K> Default for LiveCounts<K> {
    fn default() -> Self {
        Self {
            place: HashMap::new(),
            order: Vec::new(),
            blocks: Vec::new(),
            free_blocks: Vec::new(),
        }
    }
}

impl<K: Hash + Eq + Clone> LiveCounts<K> {
    pub fn new() -> Self {
        Self::default()
    }

    /// Jedan više; nov ključ počinje od 1. Vraća nov broj.
    pub fn add(&mut self, key: K) -> u64 {
        let Some(&at) = self.place.get(&key) else {
            // Jedan je najmanji mogući broj, pa nov ključ ide na kraj.
            let at = self.order.len();
            self.place.insert(key.clone(), at);
            self.order.push((key, 0));
            self.settle(at, at.checked_sub(1), 1);
            return 1;
        };
        let block = self.order[at].1;
        let Block { count, start, .. } = self.blocks[block];
        self.swap(at, start);
        self.blocks[block].start += 1;
        self.free_if_empty(block);
        self.settle(start, start.checked_sub(1), count + 1);
        count + 1
    }

    /// Jedan manje. Vraća nov broj, ili `None` ako ključa nije ni bilo:
    /// to je znak da je nešto odjavljeno dvaput.
    pub fn remove(&mut self, key: &K) -> Option<u64> {
        let at = *self.place.get(key)?;
        let block = self.order[at].1;
        let Block { count, end, .. } = self.blocks[block];
        let last = end - 1;
        self.swap(at, last);
        self.blocks[block].end = last;
        self.free_if_empty(block);
        if count == 1 {
            // Blok sa brojem 1 je na kraju niza, pa je tu sada i ključ.
            self.order.pop();
            self.place.remove(key);
        } else {
            self.settle(last, Some(end), count - 1);
        }
        Some(count - 1)
    }

    /// Nula za ključ kog nema.
    pub fn count(&self, key: &K) -> u64 {
        let block = self.place.get(key).map(|&at| self.order[at].1);
        block.map_or(0, |block| self.blocks[block].count)
    }

    /// Od najvećeg broja ka najmanjem; `take(k)` daje prvih k, a `rev()`
    /// kreće od najmanjeg.
    pub fn ranked(&self) -> impl DoubleEndedIterator<Item = (&K, u64)> {
        let blocks = &self.blocks;
        self.order.iter().map(|(key, b)| (key, blocks[*b].count))
    }

    pub fn most(&self) -> Option<(&K, u64)> {
        self.ranked().next()
    }

    pub fn least(&self) -> Option<(&K, u64)> {
        self.ranked().next_back()
    }

    pub fn len(&self) -> usize {
        self.order.len()
    }

    pub fn is_empty(&self) -> bool {
        self.order.is_empty()
    }

    /// Dva ključa istog bloka menjaju mesta.
    fn swap(&mut self, a: usize, b: usize) {
        if a != b {
            self.order.swap(a, b);
            for at in [a, b] {
                let known = self.place.get_mut(&self.order[at].0);
                *known.expect("svaki ključ iz niza je u mapi") = at;
            }
        }
    }

    /// Ključ ulazi u susedni blok ako taj ima traženi broj. Inače na tom
    /// mestu nastaje nov blok od jednog ključa.
    fn settle(&mut self, at: usize, beside: Option<usize>, count: u64) {
        let near = beside.and_then(|b| self.order.get(b)).map(|n| n.1);
        if let Some(block) = near.filter(|&b| self.blocks[b].count == count) {
            let near = &mut self.blocks[block];
            near.start = near.start.min(at);
            near.end = near.end.max(at + 1);
            self.order[at].1 = block;
            return;
        }
        let new = Block {
            count,
            start: at,
            end: at + 1,
        };
        self.order[at].1 = if let Some(block) = self.free_blocks.pop() {
            self.blocks[block] = new;
            block
        } else {
            self.blocks.push(new);
            self.blocks.len() - 1
        };
    }

    fn free_if_empty(&mut self, block: usize) {
        if self.blocks[block].start == self.blocks[block].end {
            self.free_blocks.push(block);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ranks_open_connections() {
        let mut open = LiveCounts::new();
        assert_eq!((open.most(), open.least()), (None, None));
        for server in ["a", "b", "b", "c", "b", "c"] {
            open.add(server);
        }
        assert_eq!(open.most(), Some((&"b", 3)));
        assert_eq!(open.least(), Some((&"a", 1)));
        let top: Vec<_> = open.ranked().take(2).collect();
        assert_eq!(top, [(&"b", 3), (&"c", 2)]);
        assert_eq!(open.remove(&"a"), Some(0));
        assert_eq!(open.remove(&"a"), None);
        assert_eq!((open.count(&"a"), open.len()), (0, 2));
        assert_eq!(open.least(), Some((&"c", 2)));
    }

    /// Nasumične promene, prema običnoj mapi koja se svaki put prođe.
    #[test]
    fn matches_a_plain_map() {
        let mut seed = 29u64;
        let mut below = |limit: usize| {
            seed = seed * 48271 % 2147483647;
            seed as usize % limit
        };
        for keys in [1, 2, 3, 10, 60] {
            let mut live = LiveCounts::new();
            let mut plain: HashMap<usize, u64> = HashMap::new();
            for step in 0..4_000 {
                let key = below(keys);
                // Naizmenično duže rastu, pa duže padaju, sve do praznog.
                let growing = (step / 300) % 2 == 0;
                if below(4) < if growing { 3 } else { 1 } {
                    let now = plain.entry(key).or_insert(0);
                    *now += 1;
                    assert_eq!(live.add(key), *now);
                } else {
                    let now = plain.get(&key).map(|c| c - 1);
                    match now {
                        Some(0) => drop(plain.remove(&key)),
                        Some(count) => drop(plain.insert(key, count)),
                        None => {}
                    }
                    assert_eq!(live.remove(&key), now);
                }
                assert_eq!(live.len(), plain.len());
                assert_eq!(live.is_empty(), plain.is_empty());
                assert_eq!(live.most().map(|m| m.1), plain.values().max().copied());
                assert_eq!(live.least().map(|m| m.1), plain.values().min().copied());
                let ranked: Vec<_> = live.ranked().collect();
                assert!(ranked.is_sorted_by(|a, b| a.1 >= b.1));
                assert!(ranked.iter().all(|(k, c)| plain[k] == *c));
                assert_eq!(live.count(&key), plain.get(&key).copied().unwrap_or(0));
                // Oslobođeni blokovi se koriste ponovo.
                assert!(live.blocks.len() <= keys + 1);
            }
        }
    }
}
