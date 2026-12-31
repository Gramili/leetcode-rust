//! Šta je na mapi u zadatom pravougaoniku, i šta je najbliže zadatom mestu.
//! `Boxes` za predmete koji miruju, `MovingPoints` za tačke koje se kreću.

/// Mesto u ravni, u istoj jedinici po obe ose (metri, pikseli).
pub type Point = [f64; 2];
/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.
pub type Rect = [Point; 2];

const GROUP: usize = 16;

/// Dosad najbližih `k`, uređeno: (kvadrat udaljenosti, predmet).
struct Best {
    k: usize,
    found: Vec<(f64, usize)>,
}

impl Best {
    fn new(k: usize) -> Self {
        Self {
            k,
            found: Vec::new(),
        }
    }

    /// Ko nije bliži od ovoga, ne ulazi.
    fn limit(&self) -> f64 {
        match self.k {
            0 => f64::NEG_INFINITY,
            k => self.found.get(k - 1).map_or(f64::INFINITY, |last| last.0),
        }
    }

    fn offer(&mut self, square: f64, item: usize) {
        if square < self.limit() {
            let at = self.found.partition_point(|other| other.0 <= square);
            self.found.truncate(self.k - 1);
            self.found.insert(at, (square, item));
        }
    }

    fn finish(self) -> Vec<(usize, f64)> {
        let pairs = self.found.into_iter();
        pairs.map(|(square, item)| (item, square.sqrt())).collect()
    }
}
/// Preko toliko predmeta se polje deli.
const CROWD: usize = 128;

/// R-tree složen odjednom. Odgovori su mesta u ulaznom nizu.
#[derive(Debug, Clone)]
pub struct Boxes {
    ids: Vec<u32>,
    /// `levels[0]` su predmeti, a svaki sledeći nivo ima jedan okvir za
    /// svakih `GROUP` ispod sebe.
    levels: Vec<Vec<Rect>>,
}

impl Boxes {
    /// Tačka je pravougaonik sa dva ista ugla.
    ///
    /// # Panics
    /// Kad koordinata nije konačna, ili je donji ugao iznad gornjeg.
    pub fn new(rects: &[Rect]) -> Self {
        let good = |r: &Rect| (0..2).all(|k| r[0][k] <= r[1][k]);
        let finite = |r: &Rect| r.iter().flatten().all(|x| x.is_finite());
        assert!(rects.iter().all(|r| good(r) && finite(r)), "loš okvir");
        // Po pola od svakog ugla, da zbir ne pređe najveći f64.
        let middle = |id: u32, k: usize| {
            let r = &rects[id as usize];
            r[0][k] / 2.0 + r[1][k] / 2.0
        };
        let mut ids: Vec<u32> = (0..rects.len() as u32).collect();
        ids.sort_by(|&a, &b| middle(a, 0).total_cmp(&middle(b, 0)));
        // Trake po x, u svakoj red po y: grupe ispadnu skoro kvadratne.
        let strips = (rects.len().div_ceil(GROUP) as f64).sqrt().ceil() as usize;
        for strip in ids.chunks_mut((strips * GROUP).max(1)) {
            strip.sort_by(|&a, &b| middle(a, 1).total_cmp(&middle(b, 1)));
        }
        let mut levels = vec![ids.iter().map(|&id| rects[id as usize]).collect::<Vec<_>>()];
        while levels[levels.len() - 1].len() > GROUP {
            let below = &levels[levels.len() - 1];
            levels.push(below.chunks(GROUP).map(around).collect());
        }
        Self { ids, levels }
    }

    /// Predmeti koji bar ivicom dodiruju `window`, bez određenog reda.
    pub fn touching(&self, window: &Rect) -> Vec<usize> {
        let mut out = Vec::new();
        let mut open = vec![(self.levels.len() - 1, 0)];
        while let Some((level, from)) = open.pop() {
            let rects = &self.levels[level];
            for (at, r) in rects.iter().enumerate().skip(from).take(GROUP) {
                if (0..2).any(|k| r[1][k] < window[0][k] || window[1][k] < r[0][k]) {
                    continue;
                }
                match level {
                    0 => out.push(self.ids[at] as usize),
                    _ => open.push((level - 1, at * GROUP)),
                }
            }
        }
        out
    }

    /// Najbliži predmet i udaljenost do njegove ivice (nula ako je `from`
    /// unutra).
    pub fn nearest(&self, from: Point) -> Option<(usize, f64)> {
        self.nearest_k(from, 1).pop()
    }

    /// Najbližih `k` ili manje, od najbližeg.
    pub fn nearest_k(&self, from: Point, k: usize) -> Vec<(usize, f64)> {
        let mut best = Best::new(k);
        self.search((self.levels.len() - 1, 0), from, &mut best);
        best.finish()
    }

    fn search(&self, (level, first): (usize, usize), from: Point, best: &mut Best) {
        let rects = &self.levels[level];
        let group = &rects[first..rects.len().min(first + GROUP)];
        let mut near = [(0.0, 0); GROUP];
        for (i, rect) in group.iter().enumerate() {
            near[i] = (square_to(rect, from), first + i);
        }
        let near = &mut near[..group.len()];
        // Prvo najbliži okviri: posle njih većina ostalih otpadne.
        near.sort_unstable_by(|a, b| a.0.total_cmp(&b.0));
        for &(square, at) in near.iter() {
            if square >= best.limit() {
                break;
            }
            match level {
                0 => best.offer(square, self.ids[at] as usize),
                _ => self.search((level - 1, at * GROUP), from, best),
            }
        }
    }
}

fn around(group: &[Rect]) -> Rect {
    group.iter().fold(group[0], |all, r| {
        [
            [all[0][0].min(r[0][0]), all[0][1].min(r[0][1])],
            [all[1][0].max(r[1][0]), all[1][1].max(r[1][1])],
        ]
    })
}

/// Kvadrat udaljenosti od tačke do pravougaonika.
fn square_to(rect: &Rect, from: Point) -> f64 {
    let gap = |k: usize| (rect[0][k] - from[k]).max(from[k] - rect[1][k]).max(0.0);
    gap(0).powi(2) + gap(1).powi(2)
}

/// Quadtree: polje se deli na četiri tek kad se prepuni, pa gužva na jednom
/// mestu ne usporava ostatak mape.
///
/// Brojevi predmeta treba da su mali i uzastopni: mesta su u nizu.
#[derive(Debug, Clone)]
pub struct MovingPoints {
    nodes: Vec<Node>,
    free: Vec<u32>,
    at: Vec<Option<Point>>,
    area: Rect,
}

#[derive(Debug, Clone)]
enum Node {
    Leaf(Vec<(u32, Point)>),
    /// Četiri deteta stoje jedno do drugog, od ovog mesta.
    Split(u32),
}

/// Polje na putu od korena: čvor, dubina i njegovi uglovi.
#[derive(Clone, Copy)]
struct Field {
    node: usize,
    depth: u32,
    rect: Rect,
}

/// Dublje se ne deli: tu su predmeti praktično na istom mestu.
const DEEPEST: u32 = 24;

impl Field {
    fn middle(&self) -> Point {
        [0, 1].map(|k| self.rect[0][k] / 2.0 + self.rect[1][k] / 2.0)
    }

    /// Dete u kom je tačka. Tačka van mape ide u ivično polje.
    fn toward(&self, kids: u32, p: Point) -> Self {
        let m = self.middle();
        self.kid(
            kids,
            usize::from(p[0] >= m[0]) + 2 * usize::from(p[1] >= m[1]),
        )
    }

    /// Bit 0 je desno, bit 1 gore.
    fn kid(&self, kids: u32, k: usize) -> Self {
        let (m, mut rect) = (self.middle(), self.rect);
        rect[1 - (k & 1)][0] = m[0];
        rect[1 - (k >> 1)][1] = m[1];
        Self {
            node: kids as usize + k,
            depth: self.depth + 1,
            rect,
        }
    }
}

impl MovingPoints {
    /// `area` je deo ravni u kom se predmeti očekuju. Tačka van njega ne
    /// smeta ispravnosti, samo se na ivici polja sporije dele.
    ///
    /// # Panics
    /// Kad površina nije konačna i veća od nule.
    pub fn new(area: Rect) -> Self {
        let good = |k: usize| area[0][k] < area[1][k];
        let finite = area.iter().flatten().all(|x| x.is_finite());
        assert!(finite && good(0) && good(1), "loša površina");
        Self {
            nodes: vec![Node::Leaf(Vec::new())],
            free: Vec::new(),
            at: Vec::new(),
            area,
        }
    }

    fn root(&self) -> Field {
        Field {
            node: 0,
            depth: 0,
            rect: self.area,
        }
    }

    fn leaf(&self, p: Point) -> Field {
        let mut field = self.root();
        while let Node::Split(kids) = self.nodes[field.node] {
            field = field.toward(kids, p);
        }
        field
    }

    pub fn position(&self, id: usize) -> Option<Point> {
        self.at.get(id).copied().flatten()
    }

    /// Nov predmet, ili novo mesto postojećeg.
    ///
    /// # Panics
    /// Kad koordinata nije konačna.
    pub fn put(&mut self, id: usize, p: Point) {
        assert!(p.iter().all(|x| x.is_finite()), "loše mesto");
        if id >= self.at.len() {
            self.at.resize(id + 1, None);
        }
        if let Some(old) = self.at[id].replace(p) {
            let field = self.leaf(old).node;
            if field == self.leaf(p).node {
                // Ostao je u istom polju: menja se samo zapisano mesto.
                if let Node::Leaf(items) = &mut self.nodes[field] {
                    let mine = items.iter_mut().find(|item| item.0 == id as u32);
                    mine.expect("predmet je u svom polju").1 = p;
                }
                return;
            }
            self.take(self.root(), id as u32, old);
        }
        self.insert(id as u32, p);
    }

    /// `false` ako predmeta nije bilo.
    pub fn remove(&mut self, id: usize) -> bool {
        let old = self.at.get_mut(id).and_then(Option::take);
        old.map(|p| self.take(self.root(), id as u32, p)).is_some()
    }

    fn insert(&mut self, id: u32, p: Point) {
        let mut field = self.leaf(p);
        if let Node::Leaf(items) = &mut self.nodes[field.node] {
            items.push((id, p));
        }
        while let Node::Leaf(items) = &mut self.nodes[field.node] {
            if items.len() <= CROWD || field.depth == DEEPEST {
                break;
            }
            let items = std::mem::take(items);
            let kids = self.free.pop().unwrap_or_else(|| {
                let kids = self.nodes.len() as u32;
                self.nodes.extend([const { Node::Leaf(Vec::new()) }; 4]);
                kids
            });
            for item in items {
                let kid = field.toward(kids, item.1).node;
                if let Node::Leaf(items) = &mut self.nodes[kid] {
                    items.push(item);
                }
            }
            self.nodes[field.node] = Node::Split(kids);
            // Prepuno može da bude samo polje u koje je nov ušao.
            field = field.toward(kids, p);
        }
    }

    /// Izbaci predmet i javi da li je čvor posle toga list.
    fn take(&mut self, field: Field, id: u32, p: Point) -> bool {
        let kids = match &mut self.nodes[field.node] {
            Node::Leaf(items) => {
                items.retain(|item| item.0 != id);
                return true;
            }
            Node::Split(kids) => *kids,
        };
        self.take(field.toward(kids, p), id, p) && self.merge(field.node, kids)
    }

    /// Četiri skoro prazna lista postaju jedan, tek na pola granice: inače
    /// bi nemiran predmet na ivici stalno delio i spajao isto polje.
    fn merge(&mut self, node: usize, kids: u32) -> bool {
        let range = kids as usize..kids as usize + 4;
        let mut total = 0;
        for kid in &self.nodes[range.clone()] {
            match kid {
                Node::Leaf(items) => total += items.len(),
                Node::Split(_) => return false,
            }
        }
        if total * 2 > CROWD {
            return false;
        }
        let mut all = Vec::with_capacity(total);
        for kid in &mut self.nodes[range] {
            if let Node::Leaf(items) = kid {
                all.append(items);
            }
        }
        self.nodes[node] = Node::Leaf(all);
        self.free.push(kids);
        true
    }

    /// Predmeti u pravougaoniku, sa ivicama, bez određenog reda.
    pub fn within(&self, window: &Rect) -> Vec<usize> {
        let mut out = Vec::new();
        let mut open = vec![self.root()];
        while let Some(field) = open.pop() {
            match &self.nodes[field.node] {
                Node::Leaf(items) => {
                    let inside =
                        |p: &Point| (0..2).all(|k| window[0][k] <= p[k] && p[k] <= window[1][k]);
                    out.extend(items.iter().filter(|i| inside(&i.1)).map(|i| i.0 as usize));
                }
                Node::Split(kids) => {
                    // Poredi se samo sa sredinom, pa i tačke van mape
                    // budu nađene.
                    let m = field.middle();
                    for k in 0..4 {
                        let side = [k & 1, k >> 1];
                        let meets = |a: usize| match side[a] {
                            0 => window[0][a] < m[a],
                            _ => window[1][a] >= m[a],
                        };
                        if meets(0) && meets(1) {
                            open.push(field.kid(*kids, k));
                        }
                    }
                }
            }
        }
        out
    }

    /// Najbliži predmet i udaljenost do njega.
    pub fn nearest(&self, from: Point) -> Option<(usize, f64)> {
        self.nearest_k(from, 1).pop()
    }

    /// Najbližih `k` ili manje, od najbližeg.
    pub fn nearest_k(&self, from: Point, k: usize) -> Vec<(usize, f64)> {
        let mut best = Best::new(k);
        self.search(self.root(), from, [0.0; 2], &mut best);
        best.finish()
    }

    /// `gap` je razmak do ovog polja po svakoj osi.
    fn search(&self, field: Field, from: Point, gap: [f64; 2], best: &mut Best) {
        if gap[0].powi(2) + gap[1].powi(2) >= best.limit() {
            return;
        }
        match &self.nodes[field.node] {
            Node::Leaf(items) => {
                for &(id, p) in items {
                    let square = (p[0] - from[0]).powi(2) + (p[1] - from[1]).powi(2);
                    best.offer(square, id as usize);
                }
            }
            Node::Split(kids) => {
                let m = field.middle();
                let home = usize::from(from[0] >= m[0]) + 2 * usize::from(from[1] >= m[1]);
                // Prvo polje u kom je tačka, pa susedna, pa naspramno.
                for flip in 0..4 {
                    let mut gap = gap;
                    for (k, gap) in gap.iter_mut().enumerate() {
                        if flip >> k & 1 == 1 {
                            *gap = gap.max((from[k] - m[k]).abs());
                        }
                    }
                    self.search(field.kid(*kids, home ^ flip), from, gap, best);
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> f64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 % limit) as f64
        }
        fn rect(&mut self, side: u64) -> Rect {
            let low = [self.below(100), self.below(100)];
            [low, [low[0] + self.below(side), low[1] + self.below(side)]]
        }
    }

    fn sorted(mut ids: Vec<usize>) -> Vec<usize> {
        ids.sort_unstable();
        ids
    }

    #[test]
    fn boxes_agree_with_a_full_scan() {
        let mut random = Random(9);
        for n in (0..40).chain([255, 256, 257, 1_000]) {
            let rects: Vec<Rect> = (0..n).map(|_| random.rect(12)).collect();
            let tree = Boxes::new(&rects);
            for _ in 0..20 {
                let w = random.rect(30);
                let touch = |r: &Rect| (0..2).all(|k| r[0][k] <= w[1][k] && w[0][k] <= r[1][k]);
                let want: Vec<usize> = (0..n).filter(|&i| touch(&rects[i])).collect();
                assert_eq!(sorted(tree.touching(&w)), want);
                let from = [random.below(140) - 20.0, random.below(140) - 20.0];
                let want = rects
                    .iter()
                    .map(|r| square_to(r, from).sqrt())
                    .min_by(f64::total_cmp);
                let got = tree.nearest(from);
                assert_eq!(got.map(|g| g.1), want);
                if let Some((i, far)) = got {
                    assert_eq!(square_to(&rects[i], from).sqrt(), far);
                }
            }
        }
    }

    #[test]
    fn moving_points_agree_with_a_full_scan() {
        // Drugi raspon je mali, pa se mesta ponavljaju i ide se do dna; u
        // trećem je pola tačaka van površine.
        for (seed, spread, area) in [(3, 1_000, 1_000.0), (5, 5, 1_000.0), (7, 200, 100.0)] {
            let mut random = Random(seed);
            let mut live = MovingPoints::new([[0.0; 2], [area; 2]]);
            let mut plain: Vec<Option<Point>> = vec![None; 900];
            for step in 0..6_000 {
                let id = random.below(900) as usize;
                if random.below(4) == 0.0 {
                    assert_eq!(live.remove(id), plain[id].take().is_some());
                } else {
                    let p = [random.below(spread) - 1.0, random.below(spread)];
                    live.put(id, p);
                    plain[id] = Some(p);
                }
                if step % 10 != 0 {
                    continue;
                }
                assert_eq!(live.position(id), plain[id]);
                let w = random.rect(spread);
                let inside = |p: Point| (0..2).all(|k| w[0][k] <= p[k] && p[k] <= w[1][k]);
                let want: Vec<usize> = (0..900).filter(|&i| plain[i].is_some_and(inside)).collect();
                assert_eq!(sorted(live.within(&w)), want);
                let from = [random.below(1_200) - 100.0, random.below(1_200)];
                let far = |p: &Point| ((p[0] - from[0]).powi(2) + (p[1] - from[1]).powi(2)).sqrt();
                let mut all: Vec<f64> = plain.iter().flatten().map(far).collect();
                all.sort_by(f64::total_cmp);
                let got = live.nearest_k(from, 7).into_iter().map(|n| n.1);
                assert_eq!(got.collect::<Vec<_>>(), all[..all.len().min(7)]);
                let want = all.first().copied();
                assert_eq!(live.nearest(from).map(|n| n.1), want);
            }
        }
    }

    #[test]
    fn empty_maps() {
        let live = MovingPoints::new([[0.0; 2], [1.0; 2]]);
        assert_eq!(live.nearest([0.5; 2]), None);
        assert_eq!(Boxes::new(&[]).nearest([0.5; 2]), None);
        assert!(Boxes::new(&[]).touching(&[[0.0; 2], [1.0; 2]]).is_empty());
    }
}
