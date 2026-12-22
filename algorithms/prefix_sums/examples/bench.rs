//! Meri oba rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p algo_prefix_sums --example bench`
//!
//! Dva rasporeda upita: jedan upit nad celim nizom, pa n upita. Za jedan upit
//! prefiksni zbirovi nemaju šta da uštede, a moraju da naprave ceo niz p.

use algo_prefix_sums::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga, ne oko poziva.
const ROUND: Duration = Duration::from_millis(8);

/// Niz vrednosti sa promenom znaka, i upiti po rasporedu.
fn input(n: usize, layout: &str) -> (Vec<i64>, Vec<(usize, usize)>) {
    let nums: Vec<i64> = (0..n as i64).map(|k| (k * 37) % 201 - 100).collect();
    let queries = match layout {
        "jedan upit" => vec![(0, n - 1)],
        // Upiti su različiti, a svaki pokriva dobar deo niza.
        _ => (0..n).map(|i| (i / 2, n - 1 - i / 2)).collect(),
    };
    (nums, queries)
}

/// Medijana po pozivu, u nanosekundama. Poziv se broji u krugovima, pa se
/// broj poziva udvostručuje dok krug ne traje bar `ROUND`.
fn measure(solve: Solver, nums: &[i64], queries: &[(usize, usize)]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut calls = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    black_box(solve(black_box(nums), black_box(queries)));
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(calls);
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["n upita", "jedan upit"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let (nums, queries) = input(n, layout);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &nums, &queries);
                println!("{layout:<10} n={n:>6}  {name:<10} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        let key = layout.replace(' ', "_");
        sections.push(format!("  \"{key}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
