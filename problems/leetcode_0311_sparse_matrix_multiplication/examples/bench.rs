//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0311_sparse_matrix_multiplication --example bench`
//!
//! n je strana kvadratnih tabela (zadatak dozvoljava do 100; 300 je
//! preko toga). Raspored je udeo polja koja nisu nula.
//!
//! Tri načina nisu rešenja sa stranice: `row_lists` je `compressed_rows` sa
//! posebnim nizom za svaki red, `two_pointers` spaja sažete redove prve i
//! sažete kolone druge tabele, a `reordered` je `skip_zeros` bez provere nule.

use leetcode_0311_sparse_matrix_multiplication::{SOLUTIONS, Solution, Table};
use std::cmp::Ordering;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 30, 100, 300];
const LAYOUTS: [(&str, usize); 4] = [("p1", 1), ("p5", 5), ("p30", 30), ("p100", 100)];
const ROUNDS: usize = 11;

fn lists(table: &Table) -> Vec<Vec<(usize, i32)>> {
    let row = |r: &Vec<i32>| r.iter().copied().enumerate().filter(|x| x.1 != 0).collect();
    table.iter().map(row).collect()
}

fn row_lists(a: Table, b: Table) -> Table {
    let sparse = lists(&b);
    let mut result = vec![vec![0; b[0].len()]; a.len()];
    for (row, sums) in a.iter().zip(&mut result) {
        for (&x, other) in row.iter().zip(&sparse) {
            if x != 0 {
                for &(col, y) in other {
                    sums[col] += x * y;
                }
            }
        }
    }
    result
}

fn two_pointers(a: Table, b: Table) -> Table {
    let turned: Table = (0..b[0].len())
        .map(|c| b.iter().map(|row| row[c]).collect())
        .collect();
    let (rows, cols) = (lists(&a), lists(&turned));
    let dot = |p: &[(usize, i32)], q: &[(usize, i32)]| {
        let (mut i, mut j, mut sum) = (0, 0, 0);
        while i < p.len() && j < q.len() {
            match p[i].0.cmp(&q[j].0) {
                Ordering::Less => i += 1,
                Ordering::Greater => j += 1,
                Ordering::Equal => {
                    sum += p[i].1 * q[j].1;
                    i += 1;
                    j += 1;
                }
            }
        }
        sum
    };
    rows.iter()
        .map(|r| cols.iter().map(|c| dot(r, c)).collect())
        .collect()
}

fn reordered(a: Table, b: Table) -> Table {
    let mut result = vec![vec![0; b[0].len()]; a.len()];
    for (row, sums) in a.iter().zip(&mut result) {
        for (&x, other) in row.iter().zip(&b) {
            for (sum, &y) in sums.iter_mut().zip(other) {
                *sum += x * y;
            }
        }
    }
    result
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// Kvadratna tabela sa datim udelom brojeva različitih od nule.
    fn table(&mut self, n: usize, percent: usize) -> Table {
        let mut one = || {
            if self.below(100) < percent {
                let x = 1 + self.below(100) as i32;
                if self.below(2) == 0 { x } else { -x }
            } else {
                0
            }
        };
        (0..n).map(|_| (0..n).map(|_| one()).collect()).collect()
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije tabele, a
/// njihovo oslobađanje je u vremenu, jednako za sva rešenja.
fn measure(solve: Solution, n: usize, percent: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / (n * n)).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<(Table, Table)> = (0..batch)
                    .map(|_| (random.table(n, percent), random.table(n, percent)))
                    .collect();
                let start = Instant::now();
                for (a, b) in inputs {
                    black_box(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let others: [(&str, Solution); 3] = [
        ("row_lists", row_lists),
        ("two_pointers", two_pointers),
        ("reordered", reordered),
    ];
    let mut random = Random(7);
    for (_, percent) in LAYOUTS {
        let (a, b) = (random.table(40, percent), random.table(40, percent));
        let right = SOLUTIONS[0].1(a.clone(), b.clone());
        for (name, solve) in others {
            assert_eq!(solve(a.clone(), b.clone()), right, "{name}");
        }
    }
    let mut sections = Vec::new();
    for (layout, percent) in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(others) {
                let ns = measure(solve, n, percent);
                println!("{layout:<5} n={n:>5}  {name:<16} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
