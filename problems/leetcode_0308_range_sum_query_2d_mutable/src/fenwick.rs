//! Fenwick tree čija su polja opet Fenwick tree: jedan po redovima, a u
//! svakom njegovom polju jedan po kolonama.
//! Izmena i zbir O(log m · log n); memorija O(m · n).

pub struct NumMatrix {
    // Trenutne vrednosti, da izmena zna za koliko se polje promenilo.
    matrix: Vec<Vec<i32>>,
    // Redovi i kolone se broje od 1; red 0 i kolona 0 ostaju prazni.
    tree: Vec<Vec<i32>>,
}

/// Prvo šire polje: doda najnižu jedinicu broja i.
fn wider(i: usize) -> usize {
    i + (i & i.wrapping_neg())
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        let (m, n) = (matrix.len(), matrix[0].len());
        let mut tree = vec![vec![0; n + 1]; m + 1];
        for r in 1..=m {
            tree[r][1..].copy_from_slice(&matrix[r - 1]);
        }
        // Prvo u svakom redu posebno, polje preda zbir širem od sebe.
        for row in &mut tree[1..] {
            for c in 1..=n {
                if wider(c) <= n {
                    row[wider(c)] += row[c];
                }
            }
        }
        // Zatim isto to rade celi redovi.
        for r in 1..=m {
            if wider(r) <= m {
                let (upper, lower) = tree.split_at_mut(wider(r));
                for (sum, x) in lower[0].iter_mut().zip(&upper[r]) {
                    *sum += x;
                }
            }
        }
        NumMatrix { matrix, tree }
    }

    pub fn update(&mut self, row: i32, col: i32, val: i32) {
        let (row, col) = (row as usize, col as usize);
        // Zadatak daje novu vrednost, a zbirovima treba razlika.
        let delta = val - std::mem::replace(&mut self.matrix[row][col], val);
        let mut r = row + 1;
        while r < self.tree.len() {
            let sums = &mut self.tree[r];
            let mut c = col + 1;
            while c < sums.len() {
                sums[c] += delta;
                c = wider(c);
            }
            r = wider(r);
        }
    }

    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.
    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        // Jedno polje po redovima: kolone od col1 do col2.
        let strip = |r: usize| {
            let sums = &self.tree[r];
            let (mut lo, mut hi) = (col1 as usize, col2 as usize + 1);
            let mut total = 0;
            while hi > lo {
                total += sums[hi];
                hi &= hi - 1;
            }
            while lo > hi {
                total -= sums[lo];
                lo &= lo - 1;
            }
            total
        };
        // Isti postupak po redovima, samo je sabirak cela traka.
        let (mut top, mut bottom) = (row1 as usize, row2 as usize + 1);
        let mut total = 0;
        while bottom > top {
            total += strip(bottom);
            bottom &= bottom - 1;
        }
        while top > bottom {
            total -= strip(top);
            top &= top - 1;
        }
        total
    }
}
