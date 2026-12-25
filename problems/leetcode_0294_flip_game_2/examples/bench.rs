//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0294_flip_game_2 --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 60). Rasporedi: `plus` su sami
//! plusevi, a u `parts` je svaki šesti znak u proseku minus, i svaki poziv
//! dobija drugačiji tekst. Vraćanje unazad se meri do 20, a memoizacija po
//! celom tekstu do 30: dalje traju minutima.

use leetcode_0294_flip_game_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [5, 10, 15, 20, 30, 45, 60];
const ROUNDS: usize = 9;

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut batch = 1;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        let minus = |_| layout == "parts" && below(6) == 0;
                        (0..n)
                            .map(minus)
                            .map(|m| if m { '-' } else { '+' })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for text in inputs {
                    black_box(solve(black_box(text)));
                }
                let spent = start.elapsed();
                // krug je dovoljno dug, ili ima dovoljno različitih tekstova
                if spent >= Duration::from_millis(3) && (layout == "plus" || batch >= 64) {
                    break spent.as_nanos() as f64 / batch as f64;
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
    for layout in ["plus", "parts"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "backtracking" && n > 20 || name == "memo" && n > 30 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<15} {ns:>14.1} ns");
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
