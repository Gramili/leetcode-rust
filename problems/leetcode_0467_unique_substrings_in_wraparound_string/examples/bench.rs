//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0467_unique_substrings_in_wraparound_string --example bench`
//!
//! n je dužina reči (zadatak dozvoljava do 100.000). Rasporedi:
//! - `random`: slučajna slova, pa su deonice skoro uvek od jednog slova;
//! - `short`: deonice od 1 do 3 slova;
//! - `runs`: deonice od 1 do 40 slova, sa slučajnim početkom;
//! - `one`: cela reč je jedna deonica.
//!
//! `branching` nije rešenje sa stranice: isto kao `longest_by_end`, ali se
//! tabela dira samo na poslednjih 26 mesta svake deonice.

use leetcode_0467_unique_substrings_in_wraparound_string::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn branching(s: String) -> i32 {
    let mut longest = [0; 26];
    let follows = |a: &u8, b: &u8| a + 1 == *b || (*a, *b) == (b'z', b'a');
    for run in s.as_bytes().chunk_by(follows) {
        let skip = run.len().saturating_sub(26);
        for (i, x) in run.iter().enumerate().skip(skip) {
            let best = &mut longest[usize::from(x - b'a')];
            *best = (i + 1).max(*best);
        }
    }
    longest.iter().sum::<usize>() as i32
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> String {
    let mut s = Vec::with_capacity(n);
    while s.len() < n {
        let run = match layout {
            "random" => 1,
            "short" => 1 + below(3),
            "runs" => 1 + below(40),
            _ => n,
        };
        let from = below(26);
        let end = (s.len() + run).min(n) - s.len();
        s.extend((from..from + end).map(|x| b'a' + (x % 26) as u8));
    }
    String::from_utf8(s).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let mut below = random();
    // skup svih delova je spor, pa dobija manje poziva po krugu
    let limit = if slow { 20 } else { 1_000 };
    let batch = (100_000 / n).clamp(1, limit);
    let rounds = if slow { 5 } else { ROUNDS };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<String> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "short", "runs", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("branching", branching as Solution)])
            {
                // Jedna deonica: delova je n²/2, a svaki se hešira ceo.
                if name == "all_substrings" && layout == "one" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n, name == "all_substrings");
                println!("{layout:<6} n={n:>6}  {name:<15} {ns:>12.1} ns");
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
