//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0480_sliding_window_median --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Brojevi su slučajni i32.
//! Rasporedi: `wide_*` ima k = n/2, `k1000`, `k100` i `k10` zadato k (kad je n
//! manje, k = n). `random` je bez reda, a `rising` raste: tada u uređenom
//! prozoru izlazi prvi, a ulazi na kraj, pa se pomeri ceo prozor.

use leetcode_0480_sliding_window_median::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 7] = [
    "wide_random",
    "wide_rising",
    "k1000_random",
    "k1000_rising",
    "k100_random",
    "k100_rising",
    "k10_random",
];

fn window(layout: &str, n: usize) -> usize {
    let k = match layout.split('_').next() {
        Some("k10") => 10,
        Some("k100") => 100,
        Some("k1000") => 1_000,
        _ => n / 2,
    };
    k.min(n)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as i32
    };
    let k = window(layout, n);
    let batch = (20_000 / n).clamp(1, 500);
    let mut samples = Vec::new();
    let whole = Instant::now();
    // Petnaest krugova, ili manje kad je jedan poziv dug.
    while samples.len() < 15 && (samples.len() < 3 || whole.elapsed() < Duration::from_secs(1)) {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < Duration::from_millis(4) {
            let inputs: Vec<Vec<i32>> = (0..batch)
                .map(|_| {
                    let mut nums: Vec<i32> = (0..n).map(|_| next()).collect();
                    if layout.ends_with("rising") {
                        nums.sort_unstable();
                    }
                    nums
                })
                .collect();
            let start = Instant::now();
            for nums in inputs {
                black_box(solve(black_box(nums), k as i32));
            }
            spent += start.elapsed();
            calls += batch;
        }
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Uređivanje svakog prozora bi trajalo od pola sekunde do minut.
                let k = window(layout, n);
                if name == "sort_each" && (n - k + 1) * k > 20_000_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<13} n={n:>7}  {name:<14} {ns:>13.1} ns");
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
