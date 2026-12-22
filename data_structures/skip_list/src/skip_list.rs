//! Skip list: uređena lista sa brzim trakama, sa rednim brojevima umesto
//! pokazivača i generatorom visina koji uvek daje isti niz.
/// Najviše nivoa. Sa pola čvorova na svakom sledećem, 20 je dovoljno za oko
/// milion ključeva; preko toga sve i dalje radi, samo sporije.
const MAX: usize = 20;
const NONE: u32 = u32::MAX;
/// Čvor 0 je ulaz: najviši je, i stoji ispred svih ključeva.
const HEAD: u32 = 0;

struct Node {
    key: i32,
    /// Broj nivoa na kojima čvor postoji, od 1 do `MAX`.
    height: u32,
    /// Gde u `links` počinju veze ovog čvora.
    first: u32,
}

pub struct SkipList {
    nodes: Vec<Node>,
    /// Veze svih čvorova, jedne za drugima: nivo 0, nivo 1, nivo 2...
    links: Vec<u32>,
    /// Obrisani čvorovi, odvojeno po visini.
    free: [Vec<u32>; MAX],
    /// Broj nivoa na kojima trenutno ima bar jedan ključ.
    levels: usize,
    /// Stanje generatora; ne sme da bude 0.
    random: u32,
}

impl SkipList {
    pub fn new() -> Self {
        let head = Node {
            key: i32::MIN,
            height: MAX as u32,
            first: 0,
        };
        Self {
            nodes: vec![head],
            links: vec![NONE; MAX],
            free: [const { Vec::new() }; MAX],
            levels: 0,
            random: 312,
        }
    }

    /// Mesto u `links` gde piše ko je sledeći iza čvora na ovom nivou.
    fn link(&self, node: u32, level: usize) -> usize {
        self.nodes[node as usize].first as usize + level
    }

    /// Za svaki nivo: poslednji čvor čiji je ključ manji od traženog.
    fn before(&self, key: i32) -> [u32; MAX] {
        let mut path = [HEAD; MAX];
        let mut at = HEAD;
        // Odozgo nadole: prvo dugački skokovi, pa sve kraći.
        for level in (0..self.levels).rev() {
            loop {
                let next = self.links[self.link(at, level)];
                if next == NONE || self.nodes[next as usize].key >= key {
                    break;
                }
                at = next;
            }
            // Silazi se u istom čvoru: pređeni put se ne ponavlja.
            path[level] = at;
        }
        path
    }

    /// Čvor iza `at` na nivou 0, ako baš on nosi ovaj ključ.
    fn holder(&self, at: u32, key: i32) -> Option<u32> {
        let next = self.links[self.link(at, 0)];
        let found = next != NONE && self.nodes[next as usize].key == key;
        found.then_some(next)
    }

    pub fn contains(&self, key: i32) -> bool {
        self.holder(self.before(key)[0], key).is_some()
    }

    /// Visina novog čvora: novčić se baca dok ne padne pismo.
    fn toss(&mut self) -> usize {
        // Xorshift: tri pomeranja, isti niz pri svakom pokretanju.
        self.random ^= self.random << 13;
        self.random ^= self.random >> 17;
        self.random ^= self.random << 5;
        // Svaki bit je jedno bacanje. Broj nula na kraju je broj glava.
        (self.random.trailing_zeros() as usize + 1).min(MAX)
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        let path = self.before(key);
        if self.holder(path[0], key).is_some() {
            return false;
        }
        let height = self.toss();
        let id = self.take(key, height);
        self.levels = self.levels.max(height);
        // Samo nivoi na kojima novi čvor postoji; niko drugi se ne dira.
        for (level, &at) in path.iter().enumerate().take(height) {
            let (left, new) = (self.link(at, level), self.link(id, level));
            self.links[new] = self.links[left];
            self.links[left] = id;
        }
        true
    }

    /// Mesto za čvor ove visine: obrisano ako ga ima, inače novo.
    fn take(&mut self, key: i32, height: usize) -> u32 {
        if let Some(id) = self.free[height - 1].pop() {
            self.nodes[id as usize].key = key;
            return id;
        }
        let first = self.links.len() as u32;
        self.links.resize(self.links.len() + height, NONE);
        self.nodes.push(Node {
            key,
            height: height as u32,
            first,
        });
        (self.nodes.len() - 1) as u32
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        let path = self.before(key);
        let Some(id) = self.holder(path[0], key) else {
            return false;
        };
        let height = self.nodes[id as usize].height as usize;
        // Na svakom svom nivou čvor je odmah iza onog zapamćenog na putu.
        for (level, &at) in path.iter().enumerate().take(height) {
            let (left, old) = (self.link(at, level), self.link(id, level));
            self.links[left] = self.links[old];
        }
        self.free[height - 1].push(id);
        // Ako je ovo bio najviši čvor, gornji nivoi ostaju prazni.
        while self.levels > 0 && self.links[self.levels - 1] == NONE {
            self.levels -= 1;
        }
        true
    }

    /// Ključevi od najmanjeg do najvećeg: samo nivo 0.
    pub fn iter(&self) -> impl Iterator<Item = i32> + '_ {
        let mut at = HEAD;
        std::iter::from_fn(move || {
            at = self.links[self.link(at, 0)];
            (at != NONE).then(|| self.nodes[at as usize].key)
        })
    }

    /// Ključevi na jednom nivou; za proveru da je svaki nivo deo nižeg.
    pub fn level(&self, level: usize) -> Vec<i32> {
        let mut keys = Vec::new();
        let mut at = self.links[self.link(HEAD, level)];
        while at != NONE {
            keys.push(self.nodes[at as usize].key);
            at = self.links[self.link(at, level)];
        }
        keys
    }

    /// Broj nivoa na kojima trenutno ima ključeva.
    pub fn levels(&self) -> usize {
        self.levels
    }

    /// Broj mesta za čvorove, zajedno sa slobodnima.
    pub fn places(&self) -> usize {
        self.nodes.len() - 1
    }
}

impl Default for SkipList {
    fn default() -> Self {
        Self::new()
    }
}
