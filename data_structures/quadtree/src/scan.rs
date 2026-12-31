//! Prolaz kroz sve predmete: pamti se samo gde je ko.
//! Pomeranje O(1), pravougaonik O(n).

pub type Point = [u32; 2];

#[derive(Default)]
pub struct Scan {
    /// Mesto predmeta sa brojem id; `None` ako ga nema na mapi.
    at: Vec<Option<Point>>,
}

impl Scan {
    /// Nov predmet, ili novo mesto postojećeg.
    pub fn put(&mut self, id: u32, point: Point) {
        let slot = id as usize;
        if slot >= self.at.len() {
            self.at.resize(slot + 1, None);
        }
        self.at[slot] = Some(point);
    }

    pub fn remove(&mut self, id: u32) {
        if let Some(place) = self.at.get_mut(id as usize) {
            *place = None;
        }
    }

    /// Predmeti između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {
        let mut out = Vec::new();
        for (id, place) in (0..).zip(&self.at) {
            // Svaki se pita, ma koliko daleko bio.
            if place.is_some_and(|p| inside(p, low, high)) {
                out.push(id);
            }
        }
        out
    }
}

fn inside(p: Point, low: Point, high: Point) -> bool {
    (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a])
}
