//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0073_set_matrix_zeroes --example bench`
//!
//! Tabela je n x n, a zadatak dozvoljava do 200 x 200. Rasporedi:
//! - `few`: dve nule na nasumičnim mestima;
//! - `many`: svako deseto polje je nula, pa na kraju skoro sve nestane;
//! - `none`: nijedna nula, pa se tabela samo čita.

use leetcode_0073_set_matrix_zeroes::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 10, 20, 50, 100, 200, 300];
const ROUNDS: usize = 15;

/// `count` različitih tabela. Kad bi se ponavljala ista, procesor bi
/// grananja naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<Vec<i32>>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let mut matrix: Vec<Vec<i32>> = (0..n)
                .map(|_| (0..n).map(|_| 1 + next(1_000) as i32).collect())
                .collect();
            let zeroes = match layout {
                "few" => 2,
                "many" => (n * n / 10).max(1),
                _ => 0,
            };
            for _ in 0..zeroes {
                let (r, c) = (next(n), next(n));
                matrix[r][c] = 0;
            }
            matrix
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje i oslobađanje tabela se
/// ne meri: funkcija dobija samo referencu.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali da tabele stanu u keš.
    let size = (40_000 / (n * n)).clamp(2, 500);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                seed += 1;
                let mut batch = inputs(layout, n, size, seed);
                let start = Instant::now();
                for matrix in &mut batch {
                    solve(black_box(matrix));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(batch);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["few", "many", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<5} n={n:>4}  {name:<14} {ns:>12.1} ns");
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
