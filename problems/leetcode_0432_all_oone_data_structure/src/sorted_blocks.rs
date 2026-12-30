//! Ključevi stoje u jednom nizu, od najvećeg broja ka najmanjem. Jednaki
//! brojevi čine blok, a promena za jedan je zamena sa ivicom bloka.
use std::collections::HashMap;
use std::rc::Rc;

// Gde se ključ nalazi: mesto u nizu order, i blok kome pripada.
struct Item {
    key: Rc<str>,
    place: usize,
    block: usize,
}

// Ključevi sa istim brojem zauzimaju mesta order[start..end].
struct Block {
    count: i32,
    start: usize,
    end: usize,
}

pub struct AllOne {
    map: HashMap<Rc<str>, usize>,
    items: Vec<Item>,
    // Indeksi u nizu items, poređani od najvećeg broja ka najmanjem.
    order: Vec<usize>,
    blocks: Vec<Block>,
    // Oslobođena mesta u nizovima, za ponovnu upotrebu.
    free_items: Vec<usize>,
    free_blocks: Vec<usize>,
}

impl AllOne {
    pub fn new() -> Self {
        AllOne {
            map: HashMap::new(),
            items: Vec::new(),
            order: Vec::new(),
            blocks: Vec::new(),
            free_items: Vec::new(),
            free_blocks: Vec::new(),
        }
    }

    pub fn inc(&mut self, key: String) {
        let Some(&item) = self.map.get(key.as_str()) else {
            // Broj 1 je najmanji mogući, pa nov ključ ide na kraj niza.
            let place = self.order.len();
            let item = self.add_item(key, place);
            self.order.push(item);
            self.settle(item, place.checked_sub(1), 1);
            return;
        };
        let block = self.items[item].block;
        let Block { count, start, .. } = self.blocks[block];
        // Na levu ivicu svog bloka, pa se ta ivica pomera za jedan.
        self.swap_to(item, start);
        self.blocks[block].start += 1;
        self.free_if_empty(block);
        self.settle(item, start.checked_sub(1), count + 1);
    }

    pub fn dec(&mut self, key: String) {
        let Some(&item) = self.map.get(key.as_str()) else {
            return;
        };
        let block = self.items[item].block;
        let Block { count, end, .. } = self.blocks[block];
        // Isto kao inc, samo na desnu ivicu.
        self.swap_to(item, end - 1);
        self.blocks[block].end -= 1;
        self.free_if_empty(block);
        if count == 1 {
            // Blok sa brojem 1 je poslednji, pa je i ključ na kraju niza.
            self.order.pop();
            self.map.remove(key.as_str());
            self.free_items.push(item);
        } else {
            self.settle(item, Some(end), count - 1);
        }
    }

    pub fn get_max_key(&self) -> String {
        self.key_of(self.order.first())
    }

    pub fn get_min_key(&self) -> String {
        self.key_of(self.order.last())
    }

    fn key_of(&self, item: Option<&usize>) -> String {
        match item {
            Some(&item) => self.items[item].key.to_string(),
            None => String::new(),
        }
    }

    // Ključ i onaj na mestu target zamene mesta.
    fn swap_to(&mut self, item: usize, target: usize) {
        let place = self.items[item].place;
        let other = self.order[target];
        self.order.swap(place, target);
        self.items[other].place = place;
        self.items[item].place = target;
    }

    // Ključ ulazi u susedni blok, ako taj ima traženi broj. Ako nema,
    // na tom mestu nastaje nov blok od jednog ključa.
    fn settle(&mut self, item: usize, beside: Option<usize>, count: i32) {
        let place = self.items[item].place;
        let neighbor = beside.and_then(|at| self.order.get(at));
        if let Some(&other) = neighbor {
            let block = self.items[other].block;
            if self.blocks[block].count == count {
                let near = &mut self.blocks[block];
                near.start = near.start.min(place);
                near.end = near.end.max(place + 1);
                self.items[item].block = block;
                return;
            }
        }
        let new = Block {
            count,
            start: place,
            end: place + 1,
        };
        let block = store(&mut self.blocks, &mut self.free_blocks, new);
        self.items[item].block = block;
    }

    fn free_if_empty(&mut self, block: usize) {
        if self.blocks[block].start == self.blocks[block].end {
            self.free_blocks.push(block);
        }
    }

    // Tekst se zauzima jednom; mapa i niz items dele isti Rc.
    fn add_item(&mut self, key: String, place: usize) -> usize {
        let key: Rc<str> = Rc::from(key);
        let shared = Rc::clone(&key);
        let new = Item {
            key,
            place,
            block: 0,
        };
        let item = store(&mut self.items, &mut self.free_items, new);
        self.map.insert(shared, item);
        item
    }
}

// Upisuje vrednost na oslobođeno mesto, ili na kraj kad takvog nema.
fn store<T>(list: &mut Vec<T>, free: &mut Vec<usize>, value: T) -> usize {
    if let Some(at) = free.pop() {
        list[at] = value;
        return at;
    }
    list.push(value);
    list.len() - 1
}

impl Default for AllOne {
    fn default() -> Self {
        Self::new()
    }
}
