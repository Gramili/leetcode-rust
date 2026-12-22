// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "skip_list": "/// Najviše nivoa. Sa pola čvorova na svakom sledećem, 20 je dovoljno za oko\n/// milion ključeva; preko toga sve i dalje radi, samo sporije.\nconst MAX: usize = 20;\nconst NONE: u32 = u32::MAX;\n/// Čvor 0 je ulaz: najviši je, i stoji ispred svih ključeva.\nconst HEAD: u32 = 0;\n\nstruct Node {\n    key: i32,\n    /// Broj nivoa na kojima čvor postoji, od 1 do `MAX`.\n    height: u32,\n    /// Gde u `links` počinju veze ovog čvora.\n    first: u32,\n}\n\npub struct SkipList {\n    nodes: Vec<Node>,\n    /// Veze svih čvorova, jedne za drugima: nivo 0, nivo 1, nivo 2...\n    links: Vec<u32>,\n    /// Obrisani čvorovi, odvojeno po visini.\n    free: [Vec<u32>; MAX],\n    /// Broj nivoa na kojima trenutno ima bar jedan ključ.\n    levels: usize,\n    /// Stanje generatora; ne sme da bude 0.\n    random: u32,\n}\n\nimpl SkipList {\n    pub fn new() -> Self {\n        let head = Node {\n            key: i32::MIN,\n            height: MAX as u32,\n            first: 0,\n        };\n        Self {\n            nodes: vec![head],\n            links: vec![NONE; MAX],\n            free: [const { Vec::new() }; MAX],\n            levels: 0,\n            random: 312,\n        }\n    }\n\n    /// Mesto u `links` gde piše ko je sledeći iza čvora na ovom nivou.\n    fn link(&self, node: u32, level: usize) -> usize {\n        self.nodes[node as usize].first as usize + level\n    }\n\n    /// Za svaki nivo: poslednji čvor čiji je ključ manji od traženog.\n    fn before(&self, key: i32) -> [u32; MAX] {\n        let mut path = [HEAD; MAX];\n        let mut at = HEAD;\n        // Odozgo nadole: prvo dugački skokovi, pa sve kraći.\n        for level in (0..self.levels).rev() {\n            loop {\n                let next = self.links[self.link(at, level)];\n                if next == NONE || self.nodes[next as usize].key >= key {\n                    break;\n                }\n                at = next;\n            }\n            // Silazi se u istom čvoru: pređeni put se ne ponavlja.\n            path[level] = at;\n        }\n        path\n    }\n\n    /// Čvor iza `at` na nivou 0, ako baš on nosi ovaj ključ.\n    fn holder(&self, at: u32, key: i32) -> Option<u32> {\n        let next = self.links[self.link(at, 0)];\n        let found = next != NONE && self.nodes[next as usize].key == key;\n        found.then_some(next)\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        self.holder(self.before(key)[0], key).is_some()\n    }\n\n    /// Visina novog čvora: novčić se baca dok ne padne pismo.\n    fn toss(&mut self) -> usize {\n        // Xorshift: tri pomeranja, isti niz pri svakom pokretanju.\n        self.random ^= self.random << 13;\n        self.random ^= self.random >> 17;\n        self.random ^= self.random << 5;\n        // Svaki bit je jedno bacanje. Broj nula na kraju je broj glava.\n        (self.random.trailing_zeros() as usize + 1).min(MAX)\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let path = self.before(key);\n        if self.holder(path[0], key).is_some() {\n            return false;\n        }\n        let height = self.toss();\n        let id = self.take(key, height);\n        self.levels = self.levels.max(height);\n        // Samo nivoi na kojima novi čvor postoji; niko drugi se ne dira.\n        for (level, &at) in path.iter().enumerate().take(height) {\n            let (left, new) = (self.link(at, level), self.link(id, level));\n            self.links[new] = self.links[left];\n            self.links[left] = id;\n        }\n        true\n    }\n\n    /// Mesto za čvor ove visine: obrisano ako ga ima, inače novo.\n    fn take(&mut self, key: i32, height: usize) -> u32 {\n        if let Some(id) = self.free[height - 1].pop() {\n            self.nodes[id as usize].key = key;\n            return id;\n        }\n        let first = self.links.len() as u32;\n        self.links.resize(self.links.len() + height, NONE);\n        self.nodes.push(Node {\n            key,\n            height: height as u32,\n            first,\n        });\n        (self.nodes.len() - 1) as u32\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        let path = self.before(key);\n        let Some(id) = self.holder(path[0], key) else {\n            return false;\n        };\n        let height = self.nodes[id as usize].height as usize;\n        // Na svakom svom nivou čvor je odmah iza onog zapamćenog na putu.\n        for (level, &at) in path.iter().enumerate().take(height) {\n            let (left, old) = (self.link(at, level), self.link(id, level));\n            self.links[left] = self.links[old];\n        }\n        self.free[height - 1].push(id);\n        // Ako je ovo bio najviši čvor, gornji nivoi ostaju prazni.\n        while self.levels > 0 && self.links[self.levels - 1] == NONE {\n            self.levels -= 1;\n        }\n        true\n    }\n\n    /// Ključevi od najmanjeg do najvećeg: samo nivo 0.\n    pub fn iter(&self) -> impl Iterator<Item = i32> + '_ {\n        let mut at = HEAD;\n        std::iter::from_fn(move || {\n            at = self.links[self.link(at, 0)];\n            (at != NONE).then(|| self.nodes[at as usize].key)\n        })\n    }\n\n    /// Ključevi na jednom nivou; za proveru da je svaki nivo deo nižeg.\n    pub fn level(&self, level: usize) -> Vec<i32> {\n        let mut keys = Vec::new();\n        let mut at = self.links[self.link(HEAD, level)];\n        while at != NONE {\n            keys.push(self.nodes[at as usize].key);\n            at = self.links[self.link(at, level)];\n        }\n        keys\n    }\n\n    /// Broj nivoa na kojima trenutno ima ključeva.\n    pub fn levels(&self) -> usize {\n        self.levels\n    }\n\n    /// Broj mesta za čvorove, zajedno sa slobodnima.\n    pub fn places(&self) -> usize {\n        self.nodes.len() - 1\n    }\n}\n\nimpl Default for SkipList {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted_list": "/// Redni broj koji ne vodi nikud: kraj liste.\nconst NONE: u32 = u32::MAX;\n/// Čvor 0 nema svoj ključ. Stoji ispred svih, pa i prvi ima prethodnika.\nconst HEAD: u32 = 0;\n\nstruct Node {\n    key: i32,\n    next: u32,\n}\n\npub struct SortedList {\n    /// Svi čvorovi, redom kojim su dodavani.\n    nodes: Vec<Node>,\n    /// Prvo oslobođeno mesto; ostala su vezana kroz isto polje `next`.\n    free: u32,\n}\n\nimpl SortedList {\n    pub fn new() -> Self {\n        let head = Node {\n            key: i32::MIN,\n            next: NONE,\n        };\n        Self {\n            nodes: vec![head],\n            free: NONE,\n        }\n    }\n\n    /// Poslednji čvor čiji je ključ manji od traženog.\n    fn before(&self, key: i32) -> u32 {\n        let mut at = HEAD;\n        loop {\n            let next = self.nodes[at as usize].next;\n            // Uređena lista staje čim naiđe na ključ koji nije manji.\n            if next == NONE || self.nodes[next as usize].key >= key {\n                return at;\n            }\n            at = next;\n        }\n    }\n\n    /// Čvor iza `at`, ako baš on nosi ovaj ključ.\n    fn holder(&self, at: u32, key: i32) -> Option<u32> {\n        let next = self.nodes[at as usize].next;\n        let found = next != NONE && self.nodes[next as usize].key == key;\n        found.then_some(next)\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        self.holder(self.before(key), key).is_some()\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let at = self.before(key);\n        if self.holder(at, key).is_some() {\n            return false;\n        }\n        let next = self.nodes[at as usize].next;\n        let node = Node { key, next };\n        // Prvo mesto koje je brisanje oslobodilo, pa tek onda novo.\n        let id = if self.free == NONE {\n            self.nodes.push(node);\n            (self.nodes.len() - 1) as u32\n        } else {\n            let id = self.free;\n            self.free = self.nodes[id as usize].next;\n            self.nodes[id as usize] = node;\n            id\n        };\n        // Novi čvor već pokazuje dalje, pa lista ni u jednom trenutku nije\n        // prekinuta.\n        self.nodes[at as usize].next = id;\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        let at = self.before(key);\n        let Some(id) = self.holder(at, key) else {\n            return false;\n        };\n        self.nodes[at as usize].next = self.nodes[id as usize].next;\n        // Oslobođeni čvor ide na početak spiska slobodnih.\n        self.nodes[id as usize].next = self.free;\n        self.free = id;\n        true\n    }\n\n    /// Ključevi od najmanjeg do najvećeg.\n    pub fn iter(&self) -> impl Iterator<Item = i32> + '_ {\n        let mut at = HEAD;\n        std::iter::from_fn(move || {\n            at = self.nodes[at as usize].next;\n            (at != NONE).then(|| self.nodes[at as usize].key)\n        })\n    }\n}\n\nimpl Default for SortedList {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "trazenje": [
   {
    "n": 100,
    "sorted_list": 106.7,
    "skip_list": 79.4,
    "std": 33.2
   },
   {
    "n": 1000,
    "sorted_list": 952.4,
    "skip_list": 125.2,
    "std": 52.2
   },
   {
    "n": 10000,
    "sorted_list": 18606.8,
    "skip_list": 207.7,
    "std": 70.8
   },
   {
    "n": 100000,
    "sorted_list": null,
    "skip_list": 505.6,
    "std": 106.6
   },
   {
    "n": 1000000,
    "sorted_list": null,
    "skip_list": 1170.3,
    "std": 171.1
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "sorted_list": 66.1,
    "skip_list": 118.3,
    "std": 49.7
   },
   {
    "n": 1000,
    "sorted_list": 485.5,
    "skip_list": 139.7,
    "std": 67.7
   },
   {
    "n": 10000,
    "sorted_list": 7524.5,
    "skip_list": 205.7,
    "std": 84.3
   },
   {
    "n": 100000,
    "sorted_list": null,
    "skip_list": 418.8,
    "std": 112.4
   },
   {
    "n": 1000000,
    "sorted_list": null,
    "skip_list": 650.8,
    "std": 142.7
   }
  ],
  "uzlazno": [
   {
    "n": 100,
    "sorted_list": 92.3,
    "skip_list": 63.4,
    "std": 28.6
   },
   {
    "n": 1000,
    "sorted_list": 809,
    "skip_list": 89.1,
    "std": 51.1
   },
   {
    "n": 10000,
    "sorted_list": 7997.9,
    "skip_list": 122.4,
    "std": 62.5
   },
   {
    "n": 100000,
    "sorted_list": null,
    "skip_list": 140.3,
    "std": 72.2
   },
   {
    "n": 1000000,
    "sorted_list": null,
    "skip_list": 146.9,
    "std": 82.8
   }
  ]
 },
 "concepts": []
};
