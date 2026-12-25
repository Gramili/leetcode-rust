//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0330_patching_array --example bench`
//!
//! n je granica do koje svi zbirovi moraju da postoje (zadatak dozvoljava
//! do 2^31 - 1). Rasporedi: `few` je 10 nasumičnih brojeva, `many` ih je
//! 1.000, a `ones` je 1.000 jedinica, pa domet raste najsporije.

use leetcode_0330_patching_array::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [10, 100, 1_000, 10_000, 100_000, 1_000_000, i32::MAX];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(name: &str, solve: Solution, layout: &str, n: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    // domet traje isto za svako n, pa mu grupa sme da bude velika; bez toga
    // bi se merilo čitanje sata
    let batch = if name == "reach" {
        200
    } else {
        (100_000 / n).clamp(1, 200)
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let top = n.min(10_000);
                        let mut nums: Vec<i32> = match layout {
                            "few" => (0..10).map(|_| 1 + below(top)).collect(),
                            "many" => (0..1_000).map(|_| 1 + below(top)).collect(),
                            _ => vec![1; 1_000],
                        };
                        nums.sort_unstable();
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums), black_box(n)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["few", "many", "ones"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Tabela za najveće n traži 2 GB; sa 1.000 brojeva je i
                // milion već oko milijardu koraka po pozivu.
                let most = match (name, layout) {
                    ("every_patch", _) => 10,
                    ("sum_table", "few") => 1_000_000,
                    ("sum_table", _) => 100_000,
                    _ => i32::MAX,
                };
                if n > most {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<5} n={n:>10}  {name:<12} {ns:>13.1} ns");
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
