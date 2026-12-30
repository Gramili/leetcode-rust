// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "group_list": "use std::collections::HashMap;\nuse std::rc::Rc;\n\n// Gde se ključ nalazi: u kojoj grupi, i na kom mestu u njoj.\nstruct Item {\n    key: Rc<str>,\n    group: usize,\n    at: usize,\n}\n\n// Svi ključevi sa istim brojem; members su indeksi u nizu items.\nstruct Group {\n    count: i32,\n    members: Vec<usize>,\n    prev: usize,\n    next: usize,\n}\n\npub struct AllOne {\n    map: HashMap<Rc<str>, usize>,\n    items: Vec<Item>,\n    // groups[0] je čuvar sa brojem 0. Lista je krug: posle čuvara je\n    // grupa sa najmanjim brojem, a pred njim ona sa najvećim.\n    groups: Vec<Group>,\n    // Oslobođena mesta u nizovima, za ponovnu upotrebu.\n    free_items: Vec<usize>,\n    free_groups: Vec<usize>,\n}\n\nimpl AllOne {\n    pub fn new() -> Self {\n        let guard = Group {\n            count: 0,\n            members: Vec::new(),\n            prev: 0,\n            next: 0,\n        };\n        AllOne {\n            map: HashMap::new(),\n            items: Vec::new(),\n            groups: vec![guard],\n            free_items: Vec::new(),\n            free_groups: Vec::new(),\n        }\n    }\n\n    pub fn inc(&mut self, key: String) {\n        let known = self.map.get(key.as_str()).copied();\n        // Nov ključ ima broj 0, pa polazi od čuvara.\n        let from = known.map_or(0, |item| self.items[item].group);\n        let Group { count, next, .. } = self.groups[from];\n        // Broj raste za jedan: cilj je sledeća grupa, ili nova pre nje.\n        let to = if self.groups[next].count == count + 1 {\n            next\n        } else {\n            self.add_group_after(from, count + 1)\n        };\n        let item = match known {\n            Some(item) => {\n                self.leave(item);\n                item\n            }\n            None => self.add_item(key),\n        };\n        self.join(item, to);\n    }\n\n    pub fn dec(&mut self, key: String) {\n        let Some(&item) = self.map.get(key.as_str()) else {\n            return;\n        };\n        let from = self.items[item].group;\n        let Group { count, prev, .. } = self.groups[from];\n        if count == 1 {\n            // Broj bi pao na nulu, pa ključ nestaje.\n            self.leave(item);\n            self.map.remove(key.as_str());\n            self.free_items.push(item);\n            return;\n        }\n        // Isto kao inc, samo na drugu stranu.\n        let to = if self.groups[prev].count == count - 1 {\n            prev\n        } else {\n            self.add_group_after(prev, count - 1)\n        };\n        self.leave(item);\n        self.join(item, to);\n    }\n\n    pub fn get_max_key(&self) -> String {\n        self.any_key(self.groups[0].prev)\n    }\n\n    pub fn get_min_key(&self) -> String {\n        self.any_key(self.groups[0].next)\n    }\n\n    // Kad je lista prazna, group je čuvar, a on nema članova.\n    fn any_key(&self, group: usize) -> String {\n        match self.groups[group].members.first() {\n            Some(&item) => self.items[item].key.to_string(),\n            None => String::new(),\n        }\n    }\n\n    // Tekst se zauzima jednom; mapa i niz items dele isti Rc.\n    fn add_item(&mut self, key: String) -> usize {\n        let key: Rc<str> = Rc::from(key);\n        let shared = Rc::clone(&key);\n        let new = Item {\n            key,\n            group: 0,\n            at: 0,\n        };\n        let item = match self.free_items.pop() {\n            Some(item) => {\n                self.items[item] = new;\n                item\n            }\n            None => {\n                self.items.push(new);\n                self.items.len() - 1\n            }\n        };\n        self.map.insert(shared, item);\n        item\n    }\n\n    fn join(&mut self, item: usize, group: usize) {\n        let members = &mut self.groups[group].members;\n        self.items[item].group = group;\n        self.items[item].at = members.len();\n        members.push(item);\n    }\n\n    // Vadi ključ iz njegove grupe; ako je bio jedini, nestaje i grupa.\n    fn leave(&mut self, item: usize) {\n        let Item { group, at, .. } = self.items[item];\n        let members = &mut self.groups[group].members;\n        // Na upražnjeno mesto dolazi poslednji član, pa mu se menja at.\n        members.swap_remove(at);\n        if let Some(&moved) = members.get(at) {\n            self.items[moved].at = at;\n        }\n        // Grupa koja se ispraznila ne zadržava veliku memoriju.\n        if members.capacity() > 4 * (members.len() + 1) {\n            members.shrink_to(2 * (members.len() + 1));\n        }\n        if members.is_empty() {\n            let Group { prev, next, .. } = self.groups[group];\n            self.groups[prev].next = next;\n            self.groups[next].prev = prev;\n            self.free_groups.push(group);\n        }\n    }\n\n    fn add_group_after(&mut self, prev: usize, count: i32) -> usize {\n        let next = self.groups[prev].next;\n        let group = self.free_groups.pop().unwrap_or(self.groups.len());\n        if group == self.groups.len() {\n            self.groups.push(Group {\n                count,\n                members: Vec::new(),\n                prev,\n                next,\n            });\n        } else {\n            // Stara grupa je prazna, pa joj se menjaju samo broj i veze.\n            self.groups[group].count = count;\n            self.groups[group].prev = prev;\n            self.groups[group].next = next;\n        }\n        self.groups[prev].next = group;\n        self.groups[next].prev = group;\n        group\n    }\n}\n\nimpl Default for AllOne {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "ordered_set": "use std::collections::{BTreeSet, HashMap};\nuse std::rc::Rc;\n\npub struct AllOne {\n    counts: HashMap<Rc<str>, i32>,\n    // Poređano po broju, pa po ključu: krajevi su najmanji i najveći.\n    // Tekst ključa postoji jednom, a Rc ga deli sa mapom.\n    by_count: BTreeSet<(i32, Rc<str>)>,\n}\n\nimpl AllOne {\n    pub fn new() -> Self {\n        AllOne {\n            counts: HashMap::new(),\n            by_count: BTreeSet::new(),\n        }\n    }\n\n    pub fn inc(&mut self, key: String) {\n        // Postojeći ključ se uzima iz mape, da se tekst ne kopira.\n        let known = self.counts.get_key_value(key.as_str());\n        let (key, old) = match known {\n            Some((key, &old)) => (Rc::clone(key), old),\n            None => (Rc::from(key), 0),\n        };\n        self.change(key, old, old + 1);\n    }\n\n    pub fn dec(&mut self, key: String) {\n        let known = self.counts.get_key_value(key.as_str());\n        if let Some((key, &old)) = known {\n            self.change(Rc::clone(key), old, old - 1);\n        }\n    }\n\n    // Par u skupu se ne menja na mestu: stari izlazi, a novi ulazi.\n    fn change(&mut self, key: Rc<str>, old: i32, new: i32) {\n        let mut entry = (old, key);\n        self.by_count.remove(&entry);\n        if new == 0 {\n            self.counts.remove(&entry.1);\n            return;\n        }\n        entry.0 = new;\n        self.counts.insert(Rc::clone(&entry.1), new);\n        self.by_count.insert(entry);\n    }\n\n    pub fn get_max_key(&self) -> String {\n        let last = self.by_count.last();\n        last.map_or(String::new(), |(_, key)| key.to_string())\n    }\n\n    pub fn get_min_key(&self) -> String {\n        let first = self.by_count.first();\n        first.map_or(String::new(), |(_, key)| key.to_string())\n    }\n}\n\nimpl Default for AllOne {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "scan_counts": "use std::collections::HashMap;\n\npub struct AllOne {\n    counts: HashMap<String, i32>,\n}\n\nimpl AllOne {\n    pub fn new() -> Self {\n        AllOne {\n            counts: HashMap::new(),\n        }\n    }\n\n    pub fn inc(&mut self, key: String) {\n        // Nov ključ kreće od nule, pa odmah postaje jedan.\n        *self.counts.entry(key).or_insert(0) += 1;\n    }\n\n    pub fn dec(&mut self, key: String) {\n        let Some(count) = self.counts.get_mut(&key) else {\n            return;\n        };\n        *count -= 1;\n        // Ključ sa brojem nula ne sme da ostane: bio bi najmanji.\n        if *count == 0 {\n            self.counts.remove(&key);\n        }\n    }\n\n    pub fn get_max_key(&self) -> String {\n        // Redosled u mapi ne znači ništa, pa se gleda svaki par.\n        let best = self.counts.iter().max_by_key(|&(_, &count)| count);\n        best.map_or(String::new(), |(key, _)| key.clone())\n    }\n\n    pub fn get_min_key(&self) -> String {\n        let best = self.counts.iter().min_by_key(|&(_, &count)| count);\n        best.map_or(String::new(), |(key, _)| key.clone())\n    }\n}\n\nimpl Default for AllOne {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted_blocks": "use std::collections::HashMap;\nuse std::rc::Rc;\n\n// Gde se ključ nalazi: mesto u nizu order, i blok kome pripada.\nstruct Item {\n    key: Rc<str>,\n    place: usize,\n    block: usize,\n}\n\n// Ključevi sa istim brojem zauzimaju mesta order[start..end].\nstruct Block {\n    count: i32,\n    start: usize,\n    end: usize,\n}\n\npub struct AllOne {\n    map: HashMap<Rc<str>, usize>,\n    items: Vec<Item>,\n    // Indeksi u nizu items, poređani od najvećeg broja ka najmanjem.\n    order: Vec<usize>,\n    blocks: Vec<Block>,\n    // Oslobođena mesta u nizovima, za ponovnu upotrebu.\n    free_items: Vec<usize>,\n    free_blocks: Vec<usize>,\n}\n\nimpl AllOne {\n    pub fn new() -> Self {\n        AllOne {\n            map: HashMap::new(),\n            items: Vec::new(),\n            order: Vec::new(),\n            blocks: Vec::new(),\n            free_items: Vec::new(),\n            free_blocks: Vec::new(),\n        }\n    }\n\n    pub fn inc(&mut self, key: String) {\n        let Some(&item) = self.map.get(key.as_str()) else {\n            // Broj 1 je najmanji mogući, pa nov ključ ide na kraj niza.\n            let place = self.order.len();\n            let item = self.add_item(key, place);\n            self.order.push(item);\n            self.settle(item, place.checked_sub(1), 1);\n            return;\n        };\n        let block = self.items[item].block;\n        let Block { count, start, .. } = self.blocks[block];\n        // Na levu ivicu svog bloka, pa se ta ivica pomera za jedan.\n        self.swap_to(item, start);\n        self.blocks[block].start += 1;\n        self.free_if_empty(block);\n        self.settle(item, start.checked_sub(1), count + 1);\n    }\n\n    pub fn dec(&mut self, key: String) {\n        let Some(&item) = self.map.get(key.as_str()) else {\n            return;\n        };\n        let block = self.items[item].block;\n        let Block { count, end, .. } = self.blocks[block];\n        // Isto kao inc, samo na desnu ivicu.\n        self.swap_to(item, end - 1);\n        self.blocks[block].end -= 1;\n        self.free_if_empty(block);\n        if count == 1 {\n            // Blok sa brojem 1 je poslednji, pa je i ključ na kraju niza.\n            self.order.pop();\n            self.map.remove(key.as_str());\n            self.free_items.push(item);\n        } else {\n            self.settle(item, Some(end), count - 1);\n        }\n    }\n\n    pub fn get_max_key(&self) -> String {\n        self.key_of(self.order.first())\n    }\n\n    pub fn get_min_key(&self) -> String {\n        self.key_of(self.order.last())\n    }\n\n    fn key_of(&self, item: Option<&usize>) -> String {\n        match item {\n            Some(&item) => self.items[item].key.to_string(),\n            None => String::new(),\n        }\n    }\n\n    // Ključ i onaj na mestu target zamene mesta.\n    fn swap_to(&mut self, item: usize, target: usize) {\n        let place = self.items[item].place;\n        let other = self.order[target];\n        self.order.swap(place, target);\n        self.items[other].place = place;\n        self.items[item].place = target;\n    }\n\n    // Ključ ulazi u susedni blok, ako taj ima traženi broj. Ako nema,\n    // na tom mestu nastaje nov blok od jednog ključa.\n    fn settle(&mut self, item: usize, beside: Option<usize>, count: i32) {\n        let place = self.items[item].place;\n        let neighbor = beside.and_then(|at| self.order.get(at));\n        if let Some(&other) = neighbor {\n            let block = self.items[other].block;\n            if self.blocks[block].count == count {\n                let near = &mut self.blocks[block];\n                near.start = near.start.min(place);\n                near.end = near.end.max(place + 1);\n                self.items[item].block = block;\n                return;\n            }\n        }\n        let new = Block {\n            count,\n            start: place,\n            end: place + 1,\n        };\n        let block = store(&mut self.blocks, &mut self.free_blocks, new);\n        self.items[item].block = block;\n    }\n\n    fn free_if_empty(&mut self, block: usize) {\n        if self.blocks[block].start == self.blocks[block].end {\n            self.free_blocks.push(block);\n        }\n    }\n\n    // Tekst se zauzima jednom; mapa i niz items dele isti Rc.\n    fn add_item(&mut self, key: String, place: usize) -> usize {\n        let key: Rc<str> = Rc::from(key);\n        let shared = Rc::clone(&key);\n        let new = Item {\n            key,\n            place,\n            block: 0,\n        };\n        let item = store(&mut self.items, &mut self.free_items, new);\n        self.map.insert(shared, item);\n        item\n    }\n}\n\n// Upisuje vrednost na oslobođeno mesto, ili na kraj kad takvog nema.\nfn store<T>(list: &mut Vec<T>, free: &mut Vec<usize>, value: T) -> usize {\n    if let Some(at) = free.pop() {\n        list[at] = value;\n        return at;\n    }\n    list.push(value);\n    list.len() - 1\n}\n\nimpl Default for AllOne {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "scan_counts": 48.7,
    "ordered_set": 103,
    "group_list": 63.1,
    "sorted_blocks": 59
   },
   {
    "n": 3,
    "scan_counts": 57.7,
    "ordered_set": 107.8,
    "group_list": 62.4,
    "sorted_blocks": 60.7
   },
   {
    "n": 10,
    "scan_counts": 93.4,
    "ordered_set": 120,
    "group_list": 65,
    "sorted_blocks": 61.3
   },
   {
    "n": 30,
    "scan_counts": 159,
    "ordered_set": 146.8,
    "group_list": 69.4,
    "sorted_blocks": 65.6
   },
   {
    "n": 100,
    "scan_counts": 415.2,
    "ordered_set": 173.7,
    "group_list": 69,
    "sorted_blocks": 63.4
   },
   {
    "n": 1000,
    "scan_counts": 3554.9,
    "ordered_set": 222.1,
    "group_list": 74,
    "sorted_blocks": 73
   },
   {
    "n": 3000,
    "scan_counts": 9299.5,
    "ordered_set": 256.4,
    "group_list": 88.8,
    "sorted_blocks": 86.4
   },
   {
    "n": 10000,
    "scan_counts": 27102.3,
    "ordered_set": 323.7,
    "group_list": 117.2,
    "sorted_blocks": 119.5
   }
  ],
  "updates": [
   {
    "n": 1,
    "scan_counts": 64.6,
    "ordered_set": 159.5,
    "group_list": 83.9,
    "sorted_blocks": 74.5
   },
   {
    "n": 3,
    "scan_counts": 64.2,
    "ordered_set": 171.6,
    "group_list": 83.4,
    "sorted_blocks": 78
   },
   {
    "n": 10,
    "scan_counts": 64.5,
    "ordered_set": 190.7,
    "group_list": 86.6,
    "sorted_blocks": 79.5
   },
   {
    "n": 30,
    "scan_counts": 65,
    "ordered_set": 236.7,
    "group_list": 91.4,
    "sorted_blocks": 85.9
   },
   {
    "n": 100,
    "scan_counts": 66.5,
    "ordered_set": 285.6,
    "group_list": 92.6,
    "sorted_blocks": 84.9
   },
   {
    "n": 1000,
    "scan_counts": 81.9,
    "ordered_set": 385,
    "group_list": 97.2,
    "sorted_blocks": 94.6
   },
   {
    "n": 3000,
    "scan_counts": 107.6,
    "ordered_set": 441.6,
    "group_list": 118.8,
    "sorted_blocks": 116.9
   },
   {
    "n": 10000,
    "scan_counts": 166.6,
    "ordered_set": 516.6,
    "group_list": 150.6,
    "sorted_blocks": 153.2
   }
  ],
  "skewed": [
   {
    "n": 1,
    "scan_counts": 49.2,
    "ordered_set": 102.1,
    "group_list": 62.4,
    "sorted_blocks": 58.2
   },
   {
    "n": 3,
    "scan_counts": 58,
    "ordered_set": 106.4,
    "group_list": 62.8,
    "sorted_blocks": 59.3
   },
   {
    "n": 10,
    "scan_counts": 82.7,
    "ordered_set": 116.6,
    "group_list": 63.4,
    "sorted_blocks": 60.1
   },
   {
    "n": 30,
    "scan_counts": 155,
    "ordered_set": 133.7,
    "group_list": 65.9,
    "sorted_blocks": 61.8
   },
   {
    "n": 100,
    "scan_counts": 396,
    "ordered_set": 154.5,
    "group_list": 69.1,
    "sorted_blocks": 66.1
   },
   {
    "n": 1000,
    "scan_counts": 3497.3,
    "ordered_set": 209,
    "group_list": 73.7,
    "sorted_blocks": 71.2
   },
   {
    "n": 3000,
    "scan_counts": 9680.6,
    "ordered_set": 246.3,
    "group_list": 83.9,
    "sorted_blocks": 83.6
   },
   {
    "n": 10000,
    "scan_counts": 29208.6,
    "ordered_set": 321.4,
    "group_list": 115.4,
    "sorted_blocks": 114.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Dummy head node",
     "cuvar-na-pocetku-liste.html"
    ],
    [
     "Swapping to the block edge",
     "zamena-sa-ivicom-bloka.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
    [
     "BTreeSet",
     "btreeset.html"
    ],
    [
     "Doubly linked list",
     "dvostruko-povezana-lista.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "entry",
     "entry.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
