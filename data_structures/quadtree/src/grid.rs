//! Mreža jednakih ćelija, svaka sa svojim spiskom predmeta.
//! Pomeranje O(1) za ravnomerne, pravougaonik najgore O(n + broj ćelija).

pub type Point = [u32; 2];

pub struct Grid {
    at: Vec<Option<Point>>,
    /// Ćelije red po red. Mesto stoji uz broj, da se `at` ne čita.
    cells: Vec<Vec<(u32, Point)>>,
    /// Ćelija u redu ima 2^across.
    across: u32,
    /// Stranica ćelije je 2^shift.
    shift: u32,
}

impl Grid {
    /// Mapa je 2^bits × 2^bits, a ćelija 2^shift × 2^shift.
    pub fn new(bits: u32, shift: u32) -> Self {
        assert!(shift <= bits && bits < 32);
        let across = bits - shift;
        Self {
            at: Vec::new(),
            cells: vec![Vec::new(); 1 << (2 * across)],
            across,
            shift,
        }
    }

    /// Redni broj ćelije: pomeranje bita umesto deljenja.
    fn cell(&self, [x, y]: Point) -> usize {
        let (col, row) = (x >> self.shift, y >> self.shift);
        ((row as usize) << self.across) + col as usize
    }

    /// Nov predmet, ili novo mesto postojećeg.
    pub fn put(&mut self, id: u32, point: Point) {
        let slot = id as usize;
        if slot >= self.at.len() {
            self.at.resize(slot + 1, None);
        }
        let to = self.cell(point);
        if let Some(old) = self.at[slot] {
            let from = self.cell(old);
            let list = &mut self.cells[from];
            let place = list.iter().position(|item| item.0 == id);
            let place = place.expect("predmet je u svojoj ćeliji");
            if from == to {
                // Mali korak najčešće ostane u istoj ćeliji.
                list[place].1 = point;
                self.at[slot] = Some(point);
                return;
            }
            list.swap_remove(place);
        }
        self.cells[to].push((id, point));
        self.at[slot] = Some(point);
    }

    pub fn remove(&mut self, id: u32) {
        let place = self.at.get_mut(id as usize);
        if let Some(old) = place.and_then(Option::take) {
            let from = self.cell(old);
            self.cells[from].retain(|item| item.0 != id);
        }
    }

    /// Predmeti između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {
        let mut out = Vec::new();
        // Pravougaonik sme da viri preko ivice mape, a ćelija tamo nema.
        let last = (1_u32 << (self.across + self.shift)) - 1;
        let to = high.map(|x| x.min(last) >> self.shift);
        let from = low.map(|x| x >> self.shift);
        for row in from[1]..=to[1] {
            for col in from[0]..=to[0] {
                let c = ((row as usize) << self.across) + col as usize;
                for &(id, p) in &self.cells[c] {
                    // Ćelija na ivici ima i predmeta koji su spolja.
                    if inside(p, low, high) {
                        out.push(id);
                    }
                }
            }
        }
        out
    }
}

fn inside(p: Point, low: Point, high: Point) -> bool {
    (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a])
}
