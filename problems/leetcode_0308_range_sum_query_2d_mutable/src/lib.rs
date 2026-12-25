//! LeetCode 308: Range Sum Query 2D - Mutable (premium).
//! https://leetcode.com/problems/range-sum-query-2d-mutable/
//!
//! Data je tabela m × n. Napravi strukturu sa dve operacije, izmešane bilo
//! kojim redom: `update(row, col, val)` upisuje novu vrednost, a
//! `sum_region(row1, col1, row2, col2)` vraća zbir pravougaonika od gornjeg
//! levog do donjeg desnog ugla, sa oba ugla. Strane su od 1 do 200,
//! vrednosti od -1000 do 1000, a poziva najviše 5.000.
//!
//! Zadatak je zaključan. Potpis je po uzoru na zadatke 304 i 307.

pub mod corner;
pub mod fenwick;
pub mod plain;
pub mod rows;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    /// Red, kolona i nova vrednost.
    Update(i32, i32, i32),
    /// Gornji levi i donji desni ugao, oba pripadaju pravougaoniku.
    Sum(i32, i32, i32, i32),
}

/// Napravi strukturu, izvrši pozive redom i vrati sve tražene zbirove.
pub type Runner = fn(Vec<Vec<i32>>, &[Call]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |matrix: Vec<Vec<i32>>, calls: &[Call]| {
            let mut table = $module::NumMatrix::new(matrix);
            let mut sums = Vec::new();
            for &call in calls {
                match call {
                    Call::Update(row, col, val) => table.update(row, col, val),
                    Call::Sum(r1, c1, r2, c2) => sums.push(table.sum_region(r1, c1, r2, c2)),
                }
            }
            sums
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("plain", runner!(plain)),
    ("corner", runner!(corner)),
    ("rows", runner!(rows)),
    ("fenwick", runner!(fenwick)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use Call::{Sum, Update};

    /// Prost oblik: polje po polje, iz početka.
    fn simple(matrix: &[Vec<i32>], calls: &[Call]) -> Vec<i32> {
        let mut now = matrix.to_vec();
        let mut out = Vec::new();
        for &call in calls {
            match call {
                Update(row, col, val) => now[row as usize][col as usize] = val,
                Sum(r1, c1, r2, c2) => {
                    let mut total = 0;
                    for r in r1..=r2 {
                        for c in c1..=c2 {
                            total += now[r as usize][c as usize];
                        }
                    }
                    out.push(total);
                }
            }
        }
        out
    }

    fn check(matrix: &[Vec<i32>], calls: &[Call]) {
        let expected = simple(matrix, calls);
        for (name, run) in SOLUTIONS {
            let got = run(matrix.to_vec(), calls);
            let (m, n) = (matrix.len(), matrix[0].len());
            assert!(got == expected, "{name}, {m} × {n}");
        }
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }
        fn value(&mut self) -> i32 {
            self.below(2_001) as i32 - 1_000
        }
        fn table(&mut self, m: usize, n: usize) -> Vec<Vec<i32>> {
            (0..m)
                .map(|_| (0..n).map(|_| self.value()).collect())
                .collect()
        }
        /// Dva različita ili ista mesta, manje pa veće.
        fn pair(&mut self, n: usize) -> (i32, i32) {
            let (a, b) = (self.below(n) as i32, self.below(n) as i32);
            (a.min(b), a.max(b))
        }
        fn calls(&mut self, m: usize, n: usize, count: usize) -> Vec<Call> {
            (0..count)
                .map(|_| {
                    if self.below(2) == 0 {
                        return Update(self.below(m) as i32, self.below(n) as i32, self.value());
                    }
                    let ((r1, r2), (c1, c2)) = (self.pair(m), self.pair(n));
                    Sum(r1, c1, r2, c2)
                })
                .collect()
        }
    }

    #[test]
    fn leetcode_example() {
        let matrix = [
            [3, 0, 1, 4, 2],
            [5, 6, 3, 2, 1],
            [1, 2, 0, 1, 5],
            [4, 1, 0, 1, 7],
            [1, 0, 3, 0, 5],
        ]
        .map(Vec::from);
        let calls = [Sum(2, 1, 4, 3), Update(3, 2, 2), Sum(2, 1, 4, 3)];
        assert_eq!(simple(&matrix, &calls), [8, 10]);
        check(&matrix, &calls);
    }

    #[test]
    fn edges() {
        check(
            &[vec![7]],
            &[Sum(0, 0, 0, 0), Update(0, 0, -7), Sum(0, 0, 0, 0)],
        );
        // Jedan red i jedna kolona.
        check(
            &[vec![1, 2, 3]],
            &[Sum(0, 1, 0, 2), Update(0, 2, 9), Sum(0, 0, 0, 2)],
        );
        check(
            &[vec![1], vec![2]],
            &[Sum(1, 0, 1, 0), Update(0, 0, 9), Sum(0, 0, 1, 0)],
        );
        // Ista vrednost, pa više izmena istog polja.
        let calls = [
            Update(0, 1, 2),
            Update(0, 1, 8),
            Update(0, 1, 5),
            Sum(0, 0, 1, 1),
        ];
        check(&[vec![1, 2], vec![3, 4]], &calls);
    }

    /// Svaki pravougaonik u svakoj tabeli do 6 × 6, pre i posle izmena.
    #[test]
    fn every_rectangle() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for m in 1..=6 {
            for n in 1..=6 {
                let mut calls = Vec::new();
                for _ in 0..=m * n {
                    for (r1, c1) in (0..m).flat_map(|r| (0..n).map(move |c| (r, c))) {
                        for r2 in r1..m {
                            let right = |c2| Sum(r1 as i32, c1 as i32, r2 as i32, c2 as i32);
                            calls.extend((c1..n).map(right));
                        }
                    }
                    let (r, c) = (random.below(m) as i32, random.below(n) as i32);
                    calls.push(Update(r, c, random.value()));
                }
                let matrix = random.table(m, n);
                check(&matrix, &calls);
            }
        }
    }

    #[test]
    fn random_calls() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..2_000 {
            let (m, n) = (1 + random.below(20), 1 + random.below(20));
            let matrix = random.table(m, n);
            let calls = random.calls(m, n, 30);
            check(&matrix, &calls);
        }
    }

    /// Brojevi iz tabele na stranici, za tabelu 200 × 200: po jednoj osi zbir
    /// pročita najviše 14 polja, a izmena promeni najviše 8.
    #[test]
    fn worst_counts() {
        let n = 200usize;
        let reads = |mut lo: usize, mut hi: usize| {
            let mut count = 0;
            while lo != hi {
                let far = if hi > lo { &mut hi } else { &mut lo };
                *far &= *far - 1;
                count += 1;
            }
            count
        };
        let all = (0..n).flat_map(|lo| (lo + 1..=n).map(move |hi| reads(lo, hi)));
        assert_eq!(all.max(), Some(14));
        let writes = |at: usize| {
            std::iter::successors(Some(at + 1), |i| Some(i + (i & i.wrapping_neg())))
                .take_while(|&i| i <= n)
                .count()
        };
        assert_eq!((0..n).map(writes).max(), Some(8));
    }

    #[test]
    fn largest() {
        // Najveći mogući zbir je 40 miliona, pa i32 ima dovoljno mesta.
        let full = vec![vec![1_000; 200]; 200];
        let ends = [
            Sum(0, 0, 199, 199),
            Update(199, 199, -1_000),
            Sum(0, 0, 199, 199),
        ];
        assert_eq!(simple(&full, &ends)[0], 40_000_000);
        check(&full, &ends);
        let mut random = Random(77);
        for (m, n) in [(200, 200), (200, 1), (1, 200), (3, 200)] {
            let matrix = random.table(m, n);
            let calls = random.calls(m, n, 600);
            check(&matrix, &calls);
        }
    }
}
