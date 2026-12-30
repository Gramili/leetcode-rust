//! Ključevi sa istim brojem čine grupu, a grupe su u dvostruko povezanoj
//! listi, poređane po broju. Veze su indeksi u nizu, bez Rc oko čvorova.
use std::collections::HashMap;
use std::rc::Rc;

// Gde se ključ nalazi: u kojoj grupi, i na kom mestu u njoj.
struct Item {
    key: Rc<str>,
    group: usize,
    at: usize,
}

// Svi ključevi sa istim brojem; members su indeksi u nizu items.
struct Group {
    count: i32,
    members: Vec<usize>,
    prev: usize,
    next: usize,
}

pub struct AllOne {
    map: HashMap<Rc<str>, usize>,
    items: Vec<Item>,
    // groups[0] je čuvar sa brojem 0. Lista je krug: posle čuvara je
    // grupa sa najmanjim brojem, a pred njim ona sa najvećim.
    groups: Vec<Group>,
    // Oslobođena mesta u nizovima, za ponovnu upotrebu.
    free_items: Vec<usize>,
    free_groups: Vec<usize>,
}

impl AllOne {
    pub fn new() -> Self {
        let guard = Group {
            count: 0,
            members: Vec::new(),
            prev: 0,
            next: 0,
        };
        AllOne {
            map: HashMap::new(),
            items: Vec::new(),
            groups: vec![guard],
            free_items: Vec::new(),
            free_groups: Vec::new(),
        }
    }

    pub fn inc(&mut self, key: String) {
        let known = self.map.get(key.as_str()).copied();
        // Nov ključ ima broj 0, pa polazi od čuvara.
        let from = known.map_or(0, |item| self.items[item].group);
        let Group { count, next, .. } = self.groups[from];
        // Broj raste za jedan: cilj je sledeća grupa, ili nova pre nje.
        let to = if self.groups[next].count == count + 1 {
            next
        } else {
            self.add_group_after(from, count + 1)
        };
        let item = match known {
            Some(item) => {
                self.leave(item);
                item
            }
            None => self.add_item(key),
        };
        self.join(item, to);
    }

    pub fn dec(&mut self, key: String) {
        let Some(&item) = self.map.get(key.as_str()) else {
            return;
        };
        let from = self.items[item].group;
        let Group { count, prev, .. } = self.groups[from];
        if count == 1 {
            // Broj bi pao na nulu, pa ključ nestaje.
            self.leave(item);
            self.map.remove(key.as_str());
            self.free_items.push(item);
            return;
        }
        // Isto kao inc, samo na drugu stranu.
        let to = if self.groups[prev].count == count - 1 {
            prev
        } else {
            self.add_group_after(prev, count - 1)
        };
        self.leave(item);
        self.join(item, to);
    }

    pub fn get_max_key(&self) -> String {
        self.any_key(self.groups[0].prev)
    }

    pub fn get_min_key(&self) -> String {
        self.any_key(self.groups[0].next)
    }

    // Kad je lista prazna, group je čuvar, a on nema članova.
    fn any_key(&self, group: usize) -> String {
        match self.groups[group].members.first() {
            Some(&item) => self.items[item].key.to_string(),
            None => String::new(),
        }
    }

    // Tekst se zauzima jednom; mapa i niz items dele isti Rc.
    fn add_item(&mut self, key: String) -> usize {
        let key: Rc<str> = Rc::from(key);
        let shared = Rc::clone(&key);
        let new = Item {
            key,
            group: 0,
            at: 0,
        };
        let item = match self.free_items.pop() {
            Some(item) => {
                self.items[item] = new;
                item
            }
            None => {
                self.items.push(new);
                self.items.len() - 1
            }
        };
        self.map.insert(shared, item);
        item
    }

    fn join(&mut self, item: usize, group: usize) {
        let members = &mut self.groups[group].members;
        self.items[item].group = group;
        self.items[item].at = members.len();
        members.push(item);
    }

    // Vadi ključ iz njegove grupe; ako je bio jedini, nestaje i grupa.
    fn leave(&mut self, item: usize) {
        let Item { group, at, .. } = self.items[item];
        let members = &mut self.groups[group].members;
        // Na upražnjeno mesto dolazi poslednji član, pa mu se menja at.
        members.swap_remove(at);
        if let Some(&moved) = members.get(at) {
            self.items[moved].at = at;
        }
        // Grupa koja se ispraznila ne zadržava veliku memoriju.
        if members.capacity() > 4 * (members.len() + 1) {
            members.shrink_to(2 * (members.len() + 1));
        }
        if members.is_empty() {
            let Group { prev, next, .. } = self.groups[group];
            self.groups[prev].next = next;
            self.groups[next].prev = prev;
            self.free_groups.push(group);
        }
    }

    fn add_group_after(&mut self, prev: usize, count: i32) -> usize {
        let next = self.groups[prev].next;
        let group = self.free_groups.pop().unwrap_or(self.groups.len());
        if group == self.groups.len() {
            self.groups.push(Group {
                count,
                members: Vec::new(),
                prev,
                next,
            });
        } else {
            // Stara grupa je prazna, pa joj se menjaju samo broj i veze.
            self.groups[group].count = count;
            self.groups[group].prev = prev;
            self.groups[group].next = next;
        }
        self.groups[prev].next = group;
        self.groups[next].prev = group;
        group
    }
}

impl Default for AllOne {
    fn default() -> Self {
        Self::new()
    }
}
