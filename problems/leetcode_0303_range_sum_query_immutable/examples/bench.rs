//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0303_range_sum_query_immutable --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Vreme je za ceo život
//! strukture: priprema, sva pitanja i oslobađanje. Rasporedi:
//! - `many`: 10.000 pitanja, oba kraja slučajna;
//! - `short`: 10.000 pitanja o delu od jednog do četiri broja;
//! - `one`: jedno jedino pitanje, oba kraja slučajna.
//!
//! Tabela svih odgovora za n = 10.000 traži 200 MB, pa se tu ne meri.

use leetcode_0303_range_sum_query_immutable::{all_pairs, per_query, prefix};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

type Input = (Vec<i32>, Vec<(i32, i32)>);
type Runner = fn(Input);

/// Svako pitanje se posebno krije od prevodioca, kao da stiže spolja.
macro_rules! runner {
    ($module:ident) => {{
        fn run((nums, queries): Input) {
            let array = $module::NumArray::new(nums);
            for query in &queries {
                let &(left, right) = black_box(query);
                black_box(array.sum_range(left, right));
            }
        }
        run
    }};
}

const RUNNERS: [(&str, Runner); 3] = [
    ("per_query", runner!(per_query)),
    ("all_pairs", runner!(all_pairs)),
    ("prefix", runner!(prefix)),
];

/// Medijana po ulazu, u nanosekundama. Svaki poziv ima drugi niz i pitanja.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let (count, batch) = match layout {
        "one" => (1, (100_000 / n).clamp(1, 500)),
        _ => (10_000, 2),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Input> = (0..batch)
                    .map(|_| {
                        let nums = (0..n).map(|_| below(200_001) as i32 - 100_000).collect();
                        let mut query = || {
                            let a = below(n);
                            let b = match layout {
                                "short" => (a + below(4)).min(n - 1),
                                _ => below(n),
                            };
                            (a.min(b) as i32, a.max(b) as i32)
                        };
                        (nums, (0..count).map(|_| query()).collect())
                    })
                    .collect();
                let start = Instant::now();
                for input in inputs {
                    run(black_box(input));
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
    for layout in ["many", "short", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in RUNNERS {
                if name == "all_pairs" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(run, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<10} {ns:>13.1} ns");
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
