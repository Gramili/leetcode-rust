//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0149_max_points_on_line --example bench`
//!
//! Dva rasporeda tačaka, u granicama zadatka (koordinate do 10⁴):
//! - `random`: nasumične tačke, skoro nikad tri na istoj pravoj, pa nijedno
//!   rešenje ne može da stane ranije;
//! - `lines`: tačke na pet pravih, pa najbolja prava ima oko n/5 tačaka.
//!
//! Zadatak dozvoljava najviše 300 tačaka; 1.000 pokazuje kako vreme raste
//! (bez grube sile, koja bi tu trajala skoro sekundu po pozivu).
//! Svaki poziv dobija drugi od osam ulaza, da procesor ne nauči grananja.

use leetcode_0149_max_points_on_line::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 300, 1_000];
/// Preko ovoga gruba sila traje predugo; u JSON ide `null`.
const BRUTE_FORCE_MAX: usize = 300;
const ROUNDS: usize = 15;
const VARIANTS: u64 = 8;

fn input(layout: &str, n: usize, variant: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (variant * 7_919 + n as u64);
    let mut next = move |m: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % m) as i32
    };
    let mut seen = HashSet::new();
    let mut out = Vec::with_capacity(n);
    while out.len() < n {
        let p = if layout == "random" {
            [next(20_001) - 10_000, next(20_001) - 10_000]
        } else {
            // Prava kroz (x0, y0) sa malim smerom (a, b); t bira tačku na njoj.
            let line = out.len() % 5;
            let (x0, y0) = (line as i32 * 900 - 1_800, 600 - line as i32 * 300);
            let (a, b) = ([1, 2, 3, 1, 5][line], [2, -1, 1, 0, -2][line]);
            let t = next(1_601) - 800;
            [x0 + a * t, y0 + b * t]
        };
        if seen.insert(p) {
            out.push(p.to_vec());
        }
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, inputs: &[Vec<Vec<i32>>]) -> f64 {
    let n = inputs[0].len();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch: Vec<Vec<Vec<i32>>> = (0..16.min(1 + 2_000 / n))
                    .map(|k| inputs[(calls as usize + k) % inputs.len()].clone())
                    .collect();
                calls += batch.len() as u32;
                let start = Instant::now();
                for points in batch {
                    black_box(solve(black_box(points)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "lines"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs: Vec<_> = (0..VARIANTS).map(|v| input(layout, n, v)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_MAX {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<6}  n={n:>5}  {name:<12} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
