//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0295_find_median_from_data_stream --example bench`
//!
//! n je broj dodatih brojeva; vreme je za sve pozive nad jednom strukturom,
//! zajedno sa njenim pravljenjem i oslobađanjem. Zadatak dozvoljava ukupno
//! 50.000 poziva, pa je 25.000 brojeva sa pitanjem posle svakog najviše.
//! - `each`: slučajni brojevi iz celog raspona, pitanje posle svakog;
//! - `rising`: isto, ali svaki novi broj je najveći do tada;
//! - `falling`: svaki novi je najmanji do tada;
//! - `once`: slučajni brojevi i jedno jedino pitanje, na kraju.

use leetcode_0295_find_median_from_data_stream::{Call, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 25_000];
const ROUNDS: usize = 11;

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Call> {
    let mut numbers: Vec<i32> = (0..n).map(|_| below(200_001) as i32 - 100_000).collect();
    match layout {
        "rising" => numbers.sort_unstable(),
        "falling" => numbers.sort_unstable_by(|a, b| b.cmp(a)),
        _ => {}
    }
    let mut calls = Vec::new();
    for num in numbers {
        calls.push(Call::Add(num));
        if layout != "once" {
            calls.push(Call::Find);
        }
    }
    if layout == "once" {
        calls.push(Call::Find);
    }
    calls
}

/// Medijana za jedan ceo spisak poziva, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (20_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<Call>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for one in &inputs {
                    black_box(run(black_box(one)));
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
    let mut sections = Vec::new();
    for layout in ["each", "rising", "falling", "once"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                // Kvadratno: svako pitanje prolazi kroz sve brojeve.
                if name == "on_demand" && layout != "once" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<8} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
