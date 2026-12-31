//! Quadtree: kvadrat se deli na četiri tek kad se prepuni.
//! Pomeranje O(dubina), pravougaonik gleda samo kvadrate koje dodiruje.

pub type Point = [u32; 2];

enum Node {
    /// Predmeti u ovom kvadratu; mesto stoji uz broj.
    Leaf(Vec<(u32, Point)>),
    /// Četiri deteta stoje jedno do drugog, počev od ovog mesta.
    Split(u32),
}

pub struct Quadtree {
    /// Koren je na mestu 0 i pokriva celu mapu.
    nodes: Vec<Node>,
    /// Četvorke koje su ostale prazne posle spajanja.
    free: Vec<u32>,
    at: Vec<Option<Point>>,
    side: u32,
    cap: usize,
}

impl Quadtree {
    /// Mapa je 2^bits × 2^bits, a u kvadrat staje `cap` predmeta.
    pub fn new(bits: u32, cap: usize) -> Self {
        assert!(bits < 32 && cap > 0);
        Self {
            nodes: vec![Node::Leaf(Vec::new())],
            free: Vec::new(),
            at: Vec::new(),
            side: 1 << bits,
            cap,
        }
    }

    /// List u kom je tačka, i stranica njegovog kvadrata.
    fn leaf(&self, point: Point) -> (usize, u32) {
        let (mut node, mut side) = (0, self.side);
        while let Node::Split(kids) = self.nodes[node] {
            side /= 2;
            node = kids as usize + quarter(point, side);
        }
        (node, side)
    }

    /// Nov predmet, ili novo mesto postojećeg.
    pub fn put(&mut self, id: u32, point: Point) {
        assert!(point.iter().all(|&x| x < self.side), "van mape");
        let slot = id as usize;
        if slot >= self.at.len() {
            self.at.resize(slot + 1, None);
        }
        if let Some(old) = self.at[slot] {
            let (node, side) = self.leaf(old);
            // Isti kvadrat: svi biti iznad stranice su jednaki.
            if (0..2).all(|a| (old[a] ^ point[a]) < side) {
                if let Node::Leaf(items) = &mut self.nodes[node] {
                    for item in items.iter_mut().filter(|i| i.0 == id) {
                        item.1 = point;
                    }
                }
                self.at[slot] = Some(point);
                return;
            }
            self.take(0, self.side, id, old);
        }
        self.at[slot] = Some(point);
        self.insert(id, point);
    }

    pub fn remove(&mut self, id: u32) {
        let place = self.at.get_mut(id as usize);
        if let Some(old) = place.and_then(Option::take) {
            self.take(0, self.side, id, old);
        }
    }

    fn insert(&mut self, id: u32, point: Point) {
        let (mut node, mut side) = self.leaf(point);
        if let Node::Leaf(items) = &mut self.nodes[node] {
            items.push((id, point));
        }
        // Prepun može da bude samo kvadrat u koji je nov predmet ušao.
        while let Node::Leaf(items) = &mut self.nodes[node] {
            // Kvadrat 1 × 1 se ne deli: u njemu su sve na istom mestu.
            if items.len() <= self.cap || side == 1 {
                break;
            }
            side /= 2;
            let mut parts = [const { Vec::new() }; 4];
            for item in std::mem::take(items) {
                parts[quarter(item.1, side)].push(item);
            }
            let kids = self.four(parts);
            self.nodes[node] = Node::Split(kids);
            node = kids as usize + quarter(point, side);
        }
    }

    /// Smesti četiri lista jedan do drugog i vrati mesto prvog.
    fn four(&mut self, parts: [Vec<(u32, Point)>; 4]) -> u32 {
        let leaves = parts.map(Node::Leaf);
        if let Some(kids) = self.free.pop() {
            for (k, leaf) in leaves.into_iter().enumerate() {
                self.nodes[kids as usize + k] = leaf;
            }
            return kids;
        }
        let kids = self.nodes.len() as u32;
        self.nodes.extend(leaves);
        kids
    }

    /// Izbaci predmet i javi da li je čvor posle toga list.
    fn take(&mut self, node: usize, side: u32, id: u32, p: Point) -> bool {
        let kids = match &mut self.nodes[node] {
            Node::Leaf(items) => {
                items.retain(|item| item.0 != id);
                return true;
            }
            Node::Split(kids) => *kids as usize,
        };
        let child = kids + quarter(p, side / 2);
        self.take(child, side / 2, id, p) && self.merge(node, kids)
    }

    /// Četiri skoro prazna lista postaju jedan.
    fn merge(&mut self, node: usize, kids: usize) -> bool {
        let mut total = 0;
        for kid in &self.nodes[kids..kids + 4] {
            match kid {
                Node::Leaf(items) => total += items.len(),
                Node::Split(_) => return false,
            }
        }
        // Tek na pola granice: inače bi jedan nemiran predmet na ivici
        // svakim korakom delio i spajao isti kvadrat.
        if total * 2 > self.cap {
            return false;
        }
        let mut all = Vec::with_capacity(total);
        for kid in &mut self.nodes[kids..kids + 4] {
            if let Node::Leaf(items) = kid {
                all.append(&mut std::mem::take(items));
            }
        }
        self.nodes[node] = Node::Leaf(all);
        self.free.push(kids as u32);
        true
    }

    /// Predmeti između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {
        let mut out = Vec::new();
        self.collect(0, [0, 0], self.side, (low, high), &mut out);
        out
    }

    fn collect(
        &self,
        node: usize,
        corner: Point,
        side: u32,
        (low, high): (Point, Point),
        out: &mut Vec<u32>,
    ) {
        let end = corner.map(|x| x + (side - 1));
        // Bez dodira: ništa ispod ovog čvora se ne čita.
        if (0..2).any(|a| end[a] < low[a] || high[a] < corner[a]) {
            return;
        }
        // Ceo unutra: uzmi sve, bez ijednog poređenja mesta.
        if (0..2).all(|a| low[a] <= corner[a] && end[a] <= high[a]) {
            return self.gather(node, out);
        }
        match &self.nodes[node] {
            Node::Leaf(items) => {
                for &(id, p) in items {
                    if (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a]) {
                        out.push(id);
                    }
                }
            }
            Node::Split(kids) => {
                let half = side / 2;
                for k in 0..4 {
                    // Isti red kao u `quarter`: bit 0 je desno, bit 1 gore.
                    let step = [(k & 1) * half, (k >> 1) * half];
                    let from = [corner[0] + step[0], corner[1] + step[1]];
                    let kid = (*kids + k) as usize;
                    self.collect(kid, from, half, (low, high), out);
                }
            }
        }
    }

    /// Svi predmeti ispod čvora.
    fn gather(&self, node: usize, out: &mut Vec<u32>) {
        match &self.nodes[node] {
            Node::Leaf(items) => out.extend(items.iter().map(|i| i.0)),
            Node::Split(kids) => {
                for kid in *kids..kids + 4 {
                    self.gather(kid as usize, out);
                }
            }
        }
    }

    /// Kvadrati koji se ne dele dalje: ugao, stranica i broj predmeta.
    pub fn squares(&self) -> Vec<(Point, u32, usize)> {
        let mut out = Vec::new();
        let mut open = vec![(0, [0, 0], self.side)];
        while let Some((node, [x, y], side)) = open.pop() {
            match &self.nodes[node] {
                Node::Leaf(items) => out.push(([x, y], side, items.len())),
                Node::Split(kids) => {
                    let (k, h) = (*kids as usize, side / 2);
                    open.push((k, [x, y], h));
                    open.push((k + 1, [x + h, y], h));
                    open.push((k + 2, [x, y + h], h));
                    open.push((k + 3, [x + h, y + h], h));
                }
            }
        }
        out
    }
}

/// Koja četvrtina: po jedan bit od x i od y, onaj koji vredi `half`.
fn quarter([x, y]: Point, half: u32) -> usize {
    usize::from(x & half != 0) + 2 * usize::from(y & half != 0)
}
