//! Stablo po vrednosti: elementi su podeljeni na manju i veću polovinu, pa
//! svaka opet, a uz svaki deo stoji uređen spisak njihovih mesta u nizu.
//! Pravljenje O(n log n), pitanje O(log² n), memorija O(n log n).

pub struct Tree {
    items: Vec<u32>,
    /// `rows[j]` su mesta elemenata, a elementi idu po veličini. Unutar
    /// svakog dela od 2^j elemenata mesta su uređena rastuće.
    rows: Vec<Vec<u32>>,
}

impl Tree {
    pub fn new(items: &[u32]) -> Self {
        let mut row: Vec<u32> = (0..items.len() as u32).collect();
        // Stabilno: među jednakima ostaje red po mestu.
        row.sort_by_key(|at| items[*at as usize]);
        let mut rows = vec![row];
        let mut size = 2;
        while size < items.len() {
            let mut row = rows[rows.len() - 1].clone();
            // Spajanje dva susedna uređena spiska mesta.
            for part in row.chunks_mut(size) {
                part.sort();
            }
            rows.push(row);
            size *= 2;
        }
        Self {
            items: items.to_vec(),
            rows,
        }
    }

    /// Koliko elemenata iz dela `lo..hi` reda `j` ima mesto u opsegu.
    fn inside(&self, j: usize, lo: usize, from: usize, to: usize) -> usize {
        let hi = (lo + (1 << j)).min(self.items.len());
        let part = &self.rows[j][lo.min(hi)..hi];
        // Dva polovljenja: mesta su u delu uređena.
        let before = part.partition_point(|at| (*at as usize) < from);
        part.partition_point(|at| (*at as usize) < to) - before
    }

    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.
    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {
        if k >= to.checked_sub(from)? {
            return None;
        }
        let (mut lo, mut left) = (0, k);
        for j in (0..self.rows.len()).rev() {
            let smaller = self.inside(j, lo, from, to);
            // Manja polovina ih nema dovoljno: preskače se cela.
            if left >= smaller {
                left -= smaller;
                lo += 1 << j;
            }
        }
        Some(self.items[self.rows[0][lo] as usize])
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {
        let order = &self.rows[0];
        let less = order.partition_point(|at| self.items[*at as usize] < x);
        // Prvih `less` elemenata su delovi po stepenima dvojke.
        let (mut lo, mut count) = (0, 0);
        for j in (0..self.rows.len()).rev() {
            while lo + (1 << j) <= less {
                count += self.inside(j, lo, from, to);
                lo += 1 << j;
            }
        }
        count
    }
}
