//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0464_can_i_win --example bench`
//!
//! n je najveći broj koji sme da se uzme (zadatak dozvoljava do 20). Ulaz su
//! samo dva broja, pa raspored bira cilj: `small` je malo preko n, `half` je
//! oko polovine zbira svih brojeva, a `full` je taj zbir ili malo ispod.
//! Uzastopni pozivi imaju četiri različita cilja. Isprobavanje bez pamćenja
//! se meri do 12.
//!
//! `byte_table` nije rešenje sa stranice: ista tabela odozdo, ali po jedan
//! bajt i jedan skup u koraku.

use leetcode_0464_can_i_win::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [5, 8, 10, 12, 15, 20];
const ROUNDS: usize = 9;

fn byte_table(n: i32, total: i32) -> bool {
    if total <= 0 {
        return true;
    }
    if n * (n + 1) / 2 < total {
        return false;
    }
    let mut wins = vec![false; 1 << n];
    let mut sums = vec![0_u8; 1 << n];
    for used in 1..1_usize << n {
        sums[used] = sums[used & (used - 1)] + used.trailing_zeros() as u8 + 1;
    }
    for used in (0..1_usize << n).rev() {
        wins[used] = i32::from(sums[used]) < total
            && (0..n).any(|i| used >> i & 1 == 0 && !wins[used | 1 << i]);
    }
    wins[0]
}

/// Četiri cilja za zadat raspored.
fn totals(layout: &str, n: i32) -> [i32; 4] {
    let sum = n * (n + 1) / 2;
    match layout {
        "small" => [1, 2, 3, 4].map(|k| n + k),
        "half" => [0, 1, 2, 3].map(|k| sum / 2 + k),
        _ => [0, 1, 2, 3].map(|k| sum - k),
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, layout: &str, n: i32) -> f64 {
    let totals = totals(layout, n);
    let mut batch = 1;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let start = Instant::now();
                for _ in 0..batch {
                    for total in totals {
                        black_box(solve(black_box(n), black_box(total)));
                    }
                }
                let spent = start.elapsed();
                if spent >= Duration::from_millis(3) {
                    break spent.as_nanos() as f64 / (4 * batch) as f64;
                }
                batch *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["half", "full", "small"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("byte_table", byte_table as Solution)])
            {
                if name == "backtracking" && n > 12 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>14.1} ns");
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
