//! Zbir dela niza ili tabele, za mnogo pitanja: podaci koji miruju i koji se menjaju.

use std::ops::Range;

/// Zbirovi od početka. Podaci miruju ili se samo dopisuju na kraj.
#[derive(Clone, Debug)]
pub struct PrefixSums(Vec<i64>);

impl PrefixSums {
    pub fn new(values: impl IntoIterator<Item = i64>) -> Self {
        let mut sums = Self(vec![0]);
        values.into_iter().for_each(|v| sums.push(v));
        sums
    }

    /// Nov podatak na kraj.
    pub fn push(&mut self, value: i64) {
        self.0.push(self.0[self.0.len() - 1] + value);
    }

    /// Zbir za `range.start <= i < range.end`.
    pub fn sum(&self, range: Range<usize>) -> i64 {
        self.0[range.end] - self.0[range.start]
    }
}

/// Fenwick tree: i izmena i zbir su O(log n).
#[derive(Clone, Debug)]
pub struct ChangingSums {
    values: Vec<i64>,
    /// Polje `i` drži zbir poslednjih `i & -i` brojeva pre mesta `i`; polje 0 je prazno.
    tree: Vec<i64>,
}

impl ChangingSums {
    pub fn new(values: Vec<i64>) -> Self {
        let mut tree = vec![0; values.len() + 1];
        tree[1..].copy_from_slice(&values);
        for i in 1..tree.len() {
            let parent = i + (i & i.wrapping_neg());
            if parent < tree.len() {
                tree[parent] += tree[i];
            }
        }
        Self { values, tree }
    }

    /// Dodaje na mesto `at`.
    pub fn add(&mut self, at: usize, change: i64) {
        self.values[at] += change;
        let mut i = at + 1;
        while i < self.tree.len() {
            self.tree[i] += change;
            i += i & i.wrapping_neg();
        }
    }

    /// Zamenjuje vrednost; stara se pamti, pa pozivalac ne računa razliku.
    pub fn set(&mut self, at: usize, value: i64) {
        self.add(at, value - self.values[at]);
    }

    /// Zbir za `range.start <= i < range.end`.
    pub fn sum(&self, range: Range<usize>) -> i64 {
        assert!(range.start <= range.end, "početak posle kraja");
        self.first(range.end) - self.first(range.start)
    }

    fn first(&self, mut count: usize) -> i64 {
        let mut sum = 0;
        while count > 0 {
            sum += self.tree[count];
            count &= count - 1;
        }
        sum
    }
}

/// Zbirovi od ugla tabele, za pravougaonike. Tabela miruje.
#[derive(Clone, Debug)]
pub struct TableSums {
    width: usize,
    sums: Vec<i64>,
}

impl TableSums {
    /// Tabela je zadata red po red, u jednom nizu.
    pub fn new(cells: &[i64], columns: usize) -> Self {
        assert!(columns > 0 && cells.len().is_multiple_of(columns));
        let width = columns + 1;
        // Nulti red i nulta kolona su prazni, pa ivica nije poseban slučaj.
        let mut sums = vec![0; width * (cells.len() / columns + 1)];
        for (r, row) in cells.chunks_exact(columns).enumerate() {
            let (above, below) = sums.split_at_mut((r + 1) * width);
            let above = &above[r * width + 1..];
            let mut in_row = 0;
            for ((to, up), v) in below[1..width].iter_mut().zip(above).zip(row) {
                in_row += v;
                *to = up + in_row;
            }
        }
        Self { width, sums }
    }

    pub fn sum(&self, rows: Range<usize>, columns: Range<usize>) -> i64 {
        assert!(columns.end < self.width, "kolona van tabele");
        let at = |r: usize, c: usize| self.sums[r * self.width + c];
        // Ugao oduzet dvaput vraća se jednom.
        at(rows.end, columns.end) - at(rows.start, columns.end) - at(rows.end, columns.start)
            + at(rows.start, columns.start)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn random() -> impl FnMut(usize) -> usize {
        let mut seed = 11u64;
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    #[test]
    fn both_match_plain_sums() {
        let mut below = random();
        for n in 0..40 {
            let mut plain: Vec<i64> = (0..n).map(|_| below(200) as i64 - 100).collect();
            let mut changing = ChangingSums::new(plain.clone());
            for step in 0..60 {
                if n > 0 {
                    let (at, v) = (below(n), below(200) as i64 - 100);
                    if step % 2 == 0 {
                        plain[at] = v;
                        changing.set(at, v);
                    } else {
                        plain[at] += v;
                        changing.add(at, v);
                    }
                }
                let to = below(n + 1);
                let range = below(to + 1)..to;
                let expected: i64 = plain[range.clone()].iter().sum();
                assert_eq!(changing.sum(range.clone()), expected);
                assert_eq!(PrefixSums::new(plain.iter().copied()).sum(range), expected);
            }
        }
    }

    #[test]
    fn appending_keeps_old_answers() {
        let mut sums = PrefixSums::new([5, -2]);
        sums.push(4);
        assert_eq!((sums.sum(0..2), sums.sum(1..3), sums.sum(3..3)), (3, 2, 0));
    }

    #[test]
    fn table_matches_cell_by_cell() {
        let mut below = random();
        for (rows, columns) in [(0, 3), (1, 1), (1, 7), (6, 1), (5, 8)] {
            let cells: Vec<i64> = (0..rows * columns).map(|_| below(99) as i64 - 49).collect();
            let table = TableSums::new(&cells, columns);
            for _ in 0..200 {
                let (bottom, right) = (below(rows + 1), below(columns + 1));
                let (top, left) = (below(bottom + 1), below(right + 1));
                let expected: i64 = (top..bottom)
                    .flat_map(|r| (left..right).map(move |c| (r, c)))
                    .map(|(r, c)| cells[r * columns + c])
                    .sum();
                assert_eq!(table.sum(top..bottom, left..right), expected);
            }
        }
    }
}
