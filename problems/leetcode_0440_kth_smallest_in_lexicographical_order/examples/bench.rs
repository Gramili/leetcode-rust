//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0440_kth_smallest_in_lexicographical_order --example bench`
//!
//! Svaki poziv dobija drugačije n, od 90 % do 100 % navedenog. Rasporedi:
//! - `any`: k je bilo gde od 1 do n;
//! - `start`: k je najviše 10, pa je hod od početka kratak;
//! - `end`: k je među poslednjih deset, gde se preskače najviše grana.
//!
//! Hod se za k po celom opsegu meri do milion, jer je linearan.

use leetcode_0440_kth_smallest_in_lexicographical_order::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [
    10,
    100,
    1_000,
    10_000,
    1_000_000,
    100_000_000,
    1_000_000_000,
];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, layout: &str, n: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let inputs: Vec<(i32, i32)> = (0..batch)
            .map(|_| {
                let n = n - below(n / 10 + 1);
                let k = match layout {
                    "any" => 1 + below(n),
                    "start" => 1 + below(n.min(10)),
                    _ => n - below(n.min(10)),
                };
                (n, k)
            })
            .collect();
        let start = Instant::now();
        for &(n, k) in &inputs {
            black_box(solve(black_box(n), black_box(k)));
        }
        let spent = start.elapsed();
        // Serija se prvo povećava, dok ne traje bar 5 ms.
        if spent < Duration::from_millis(5) {
            batch *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(batch));
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["any", "start", "end"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "walk" && layout != "start" && n > 1_000_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>10}  {name:<14} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
