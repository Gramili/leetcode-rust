//! R-tree koji raste: svaki nov pravougaonik ide u grupu kojoj najmanje
//! smeta, a prepuna grupa se deli.
//! Dodavanje O(log n), pitanje najgore O(n).

/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.
pub type Rect = [[u32; 2]; 2];

/// Okvir i broj: u listu broj pravougaonika, a iznad lista broj čvora.
type Entry = (Rect, u32);

#[derive(Clone)]
struct Node {
    leaf: bool,
    entries: Vec<Entry>,
}

#[derive(Clone)]
pub struct GrownTree {
    nodes: Vec<Node>,
    root: usize,
    count: u32,
    /// Najviše zapisa u čvoru.
    max: usize,
}

impl GrownTree {
    pub fn new(rects: &[Rect], max: usize) -> Self {
        assert!(max >= 2);
        let root = Node {
            leaf: true,
            entries: Vec::new(),
        };
        let mut tree = Self {
            nodes: vec![root],
            root: 0,
            count: 0,
            max,
        };
        for rect in rects {
            tree.add(*rect);
        }
        tree
    }

    pub fn add(&mut self, rect: Rect) {
        let id = self.count;
        self.count += 1;
        if let Some(sibling) = self.insert(self.root, (rect, id)) {
            // Koren se podelio: nov koren iznad oba dela. Samo ovako stablo
            // dobija nivo, pa su svi listovi uvek na istoj dubini.
            let old = (self.bounds(self.root), self.root as u32);
            self.nodes.push(Node {
                leaf: false,
                entries: vec![old, sibling],
            });
            self.root = self.nodes.len() - 1;
        }
    }

    /// Vraća nov čvor ako se ovaj podelio.
    fn insert(&mut self, at: usize, new: Entry) -> Option<Entry> {
        if self.nodes[at].leaf {
            self.nodes[at].entries.push(new);
        } else {
            let best = self.choose(at, &new.0);
            let child = self.nodes[at].entries[best].1 as usize;
            let sibling = self.insert(child, new);
            // Okvir na putu mora da obuhvati i novog.
            self.nodes[at].entries[best].0 = self.bounds(child);
            self.nodes[at].entries.extend(sibling);
        }
        (self.nodes[at].entries.len() > self.max).then(|| self.split(at))
    }

    /// Grupa čiji okvir najmanje poraste; kad je isto, manja od njih.
    fn choose(&self, at: usize, rect: &Rect) -> usize {
        let cost = |i: usize| {
            let old = &self.nodes[at].entries[i].0;
            let area = area(old);
            (self::area(&join(old, rect)) - area, area)
        };
        let all = 0..self.nodes[at].entries.len();
        all.min_by_key(|&i| cost(i)).expect("čvor nije prazan")
    }

    /// Poređa zapise po jednoj osi i preseče tamo gde se okviri dva dela
    /// najmanje preklapaju; kad je isto, gde im je površina manja.
    fn split(&mut self, at: usize) -> Entry {
        let mut all = std::mem::take(&mut self.nodes[at].entries);
        // Nijedan deo ne sme da ostane skoro prazan.
        let least = self.max.div_ceil(3);
        let mut best = ((u64::MAX, u64::MAX), 0, 0);
        for axis in 0..2 {
            sort(&mut all, axis);
            for cut in least..=all.len() - least {
                let (a, b) = (around(&all[..cut]), around(&all[cut..]));
                let cost = (shared(&a, &b), area(&a) + area(&b));
                if cost < best.0 {
                    best = (cost, axis, cut);
                }
            }
        }
        let (_, axis, cut) = best;
        sort(&mut all, axis);
        let rest = all.split_off(cut);
        let sibling = (around(&rest), self.nodes.len() as u32);
        let leaf = self.nodes[at].leaf;
        self.nodes[at].entries = all;
        self.nodes.push(Node {
            leaf,
            entries: rest,
        });
        sibling
    }

    fn bounds(&self, node: usize) -> Rect {
        around(&self.nodes[node].entries)
    }

    /// Brojevi pravougaonika koji dodiruju `window`.
    pub fn touching(&self, window: &Rect) -> Vec<u32> {
        let mut out = Vec::new();
        self.collect(self.root, window, &mut out);
        out
    }

    fn collect(&self, at: usize, window: &Rect, out: &mut Vec<u32>) {
        let node = &self.nodes[at];
        for (rect, id) in &node.entries {
            if !touch(rect, window) {
                continue;
            }
            if node.leaf {
                out.push(*id);
            } else {
                // Okviri se preklapaju, pa ovakvih grana može biti više.
                self.collect(*id as usize, window, out);
            }
        }
    }

    /// Grupe u listovima, za proveru i crtež.
    pub fn groups(&self) -> Vec<Vec<u32>> {
        let (mut out, mut open) = (Vec::new(), vec![self.root]);
        while let Some(at) = open.pop() {
            let ids = self.nodes[at].entries.iter().map(|e| e.1);
            if self.nodes[at].leaf {
                out.push(ids.collect());
            } else {
                open.extend(ids.rev().map(|id| id as usize));
            }
        }
        out
    }
}

fn sort(entries: &mut [Entry], axis: usize) {
    entries.sort_by_key(|(r, id)| (r[0][axis] + r[1][axis], *id));
}

/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.
fn touch(a: &Rect, b: &Rect) -> bool {
    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])
}

/// Najmanji okvir oko oba.
fn join(a: &Rect, b: &Rect) -> Rect {
    let low = [0, 1].map(|k| a[0][k].min(b[0][k]));
    [low, [0, 1].map(|k| a[1][k].max(b[1][k]))]
}

fn around(entries: &[Entry]) -> Rect {
    let none = [[u32::MAX; 2], [0; 2]];
    entries.iter().fold(none, |all, (r, _)| join(&all, r))
}

/// Broj polja; koordinate su ispod 2^31, pa proizvod uvek staje.
fn area(r: &Rect) -> u64 {
    let side = |k: usize| u64::from(r[1][k] - r[0][k] + 1);
    side(0) * side(1)
}

/// Broj zajedničkih polja dva okvira.
fn shared(a: &Rect, b: &Rect) -> u64 {
    let side = |k: usize| {
        let (from, to) = (a[0][k].max(b[0][k]), a[1][k].min(b[1][k]));
        u64::from((to + 1).saturating_sub(from))
    };
    side(0) * side(1)
}
