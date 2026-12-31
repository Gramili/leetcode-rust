//! Prolaz: ništa se ne sprema, svako pitanje pročita ceo opseg.
//! Pravljenje O(n) (kopija), pitanje O(n).

pub struct Scan {
    items: Vec<i32>,
}

impl Scan {
    pub fn new(items: &[i32]) -> Self {
        Self {
            items: items.to_vec(),
        }
    }

    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.
    pub fn min(&self, from: usize, to: usize) -> Option<i32> {
        // Redom kroz susedna polja, bez ijednog skoka po memoriji.
        self.items[from..to].iter().copied().min()
    }
}
