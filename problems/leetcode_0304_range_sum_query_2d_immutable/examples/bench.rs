//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0304_range_sum_query_2d_immutable --example bench`
//!
//! n je strana kvadratne tabele (zadatak dozvoljava do 200). Vreme je za ceo
//! život strukture: priprema, sva pitanja i oslobađanje. Rasporedi:
//! - `many`: 10.000 pitanja, oba ugla slučajna;
//! - `flat`: 10.000 pitanja o delu samo jednog reda;
//! - `one`: jedno jedino pitanje, oba ugla slučajna.

use leetcode_0304_range_sum_query_2d_immutable::{Query, corner_sums, per_query, row_prefix};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 200];
const ROUNDS: usize = 15;

type Input = (Vec<Vec<i32>>, Vec<Query>);
type Runner = fn(Input);

/// Svako pitanje se posebno krije od prevodioca, kao da stiže spolja.
macro_rules! runner {
    ($module:ident) => {{
        fn run((matrix, queries): Input) {
            let matrix = $module::NumMatrix::new(matrix);
            for query in &queries {
                let &[r1, c1, r2, c2] = black_box(query);
                black_box(matrix.sum_region(r1, c1, r2, c2));
            }
        }
        run
    }};
}

const RUNNERS: [(&str, Runner); 3] = [
    ("per_query", runner!(per_query)),
    ("row_prefix", runner!(row_prefix)),
    ("corner_sums", runner!(corner_sums)),
];

/// Medijana po ulazu, u nanosekundama. Svaki poziv ima drugu tabelu i pitanja.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let (count, batch) = match layout {
        "one" => (1, (100_000 / (n * n)).clamp(2, 500)),
        _ => (10_000, 2),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Input> = (0..batch)
                    .map(|_| {
                        let mut row = || (0..n).map(|_| below(20_001) as i32 - 10_000).collect();
                        let matrix = (0..n).map(|_| row()).collect();
                        let mut query = || {
                            let (a, c, d) = (below(n), below(n), below(n));
                            let b = if layout == "flat" { a } else { below(n) };
                            [a.min(b), c.min(d), a.max(b), c.max(d)].map(|x| x as i32)
                        };
                        (matrix, (0..count).map(|_| query()).collect())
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
    for layout in ["many", "flat", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in RUNNERS {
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
