//! Blokovi sa malom tabelom: sparse table samo nad najmanjima celih
//! blokova, a za ivice najmanji od početka i do kraja svog bloka.
//! Pravljenje O(n), pitanje O(1) jer je blok stalne dužine, memorija O(n).

/// Dužina bloka. Opseg unutar jednog bloka se pročita ceo.
const SIZE: usize = 32;

pub struct Blocks {
    items: Vec<i32>,
    /// Najmanji od početka bloka do ovog mesta, zajedno sa njim.
    head: Vec<i32>,
    /// Najmanji od ovog mesta do kraja bloka.
    tail: Vec<i32>,
    /// Sparse table nad blokovima: `rows[k][b]` pokriva 2^k blokova.
    rows: Vec<Vec<i32>>,
}

impl Blocks {
    pub fn new(items: &[i32]) -> Self {
        let (mut head, mut tail) = (items.to_vec(), items.to_vec());
        for block in head.chunks_mut(SIZE) {
            for i in 1..block.len() {
                block[i] = block[i].min(block[i - 1]);
            }
        }
        for block in tail.chunks_mut(SIZE) {
            for i in (1..block.len()).rev() {
                block[i - 1] = block[i - 1].min(block[i]);
            }
        }
        // Najmanji celog bloka već piše na njegovom prvom mestu u `tail`.
        let blocks: Vec<i32> = tail.iter().copied().step_by(SIZE).collect();
        let mut rows = vec![blocks];
        let mut half = 1;
        while 2 * half <= rows[0].len() {
            let last = &rows[rows.len() - 1];
            let pairs = last.iter().zip(&last[half..]);
            let next = pairs.map(|(a, b)| *a.min(b)).collect();
            rows.push(next);
            half *= 2;
        }
        Self {
            items: items.to_vec(),
            head,
            tail,
            rows,
        }
    }

    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.
    pub fn min(&self, from: usize, to: usize) -> Option<i32> {
        if from >= to {
            return None;
        }
        let (first, last) = (from / SIZE, (to - 1) / SIZE);
        if first == last {
            // Nijedna ivica bloka nije pređena, pa gotovog odgovora nema.
            return self.items[from..to].iter().copied().min();
        }
        let edges = self.tail[from].min(self.head[to - 1]);
        let whole = last - first - 1;
        if whole == 0 {
            return Some(edges);
        }
        // Celi blokovi između: dva preklopljena komada, kao i ranije.
        let k = whole.ilog2() as usize;
        let row = &self.rows[k];
        Some(edges.min(row[first + 1]).min(row[last - (1 << k)]))
    }
}
