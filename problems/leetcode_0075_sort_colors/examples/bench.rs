//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0075_sort_colors --example bench`
//!
//! Zadatak dozvoljava do 300 brojeva. Tri rasporeda ulaza:
//! - `random`: svaka boja jednako verovatna, bez ikakvog reda;
//! - `sorted`: niz je već uređen;
//! - `reversed`: prvo dvojke, pa jedinice, pa nule.

use leetcode_0075_sort_colors::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 3, 10, 30, 100, 300, 1_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugi niz, da
/// procesor ne nauči raspored boja napamet. Pravljenje i oslobađanje nizova
/// se ne mere.
fn measure(solve: Solver, inputs: &[Vec<i32>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(4) {
                let mut batch = inputs.to_vec();
                let start = Instant::now();
                for nums in &mut batch {
                    solve(black_box(nums));
                }
                spent += start.elapsed();
                black_box(batch);
                calls += inputs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut random = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % 3) as i32
    };
    let mut sections = Vec::new();
    for layout in ["random", "sorted", "reversed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (100_000 / n).clamp(20, 2_000);
            let inputs: Vec<Vec<i32>> = (0..count)
                .map(|_| {
                    let mut nums: Vec<i32> = (0..n).map(|_| random()).collect();
                    match layout {
                        "sorted" => nums.sort_unstable(),
                        "reversed" => nums.sort_unstable_by(|a, b| b.cmp(a)),
                        _ => {}
                    }
                    nums
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "neighbours" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name == "neighbours" && layout != "sorted";
                let some = if slow {
                    inputs.len().min(2_000_000 / n / n + 2)
                } else {
                    count
                };
                let ns = measure(solve, &inputs[..some.max(1)]);
                println!("{layout:<9} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
