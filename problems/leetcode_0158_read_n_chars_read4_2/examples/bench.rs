//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0158_read_n_chars_read4_2 --example bench`
//!
//! `n` je dužina fajla, a meri se čitanje celog fajla nizom poziva `read`,
//! uz pravljenje strukture. Zadatak dozvoljava fajl do 500 znakova i do
//! 10 poziva; veći n i više poziva su tu da se vidi kako vreme raste.
//! Svaki krug dobija drugi fajl i druge dužine poziva.
//! - `small`: svaki poziv traži 1 do 3 znaka, pa skoro svaki prelazi
//!   granicu četvorke i ostatak prelazi u sledeći poziv;
//! - `mixed`: svaki poziv traži 1 do 50 znakova;
//! - `large`: svaki poziv traži 100 do 500 znakova.

use leetcode_0158_read_n_chars_read4_2::{Reader4, Runner, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

struct Case {
    file: Vec<u8>,
    queries: Vec<usize>,
}

fn inputs(layout: &str, n: usize) -> Vec<Case> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut next = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let (low, high) = match layout {
        "small" => (1, 3),
        "mixed" => (1, 50),
        _ => (100, 500),
    };
    (0..(20_000 / n).clamp(2, 64))
        .map(|_| {
            let file: Vec<u8> = (0..n).map(|_| b'a' + next(26) as u8).collect();
            let mut queries = Vec::new();
            let mut sum = 0;
            // Pozivi dok se ne pročita ceo fajl, plus jedan na kraju fajla.
            while sum <= n {
                let q = low + next(high - low + 1);
                queries.push(q);
                sum += q;
            }
            Case { file, queries }
        })
        .collect()
}

/// Medijana za čitanje celog fajla, u nanosekundama.
fn measure(run: Runner, list: &[Case], out: &mut [u8], counts: &mut Vec<usize>) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(3) {
                let start = Instant::now();
                for case in list {
                    counts.clear();
                    let mut src = Reader4::new(black_box(&case.file));
                    run(&mut src, black_box(&case.queries), &mut *out, &mut *counts);
                    black_box(&counts);
                }
                spent += start.elapsed();
                calls += list.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut out = vec![0u8; 12_000];
    let mut counts = Vec::with_capacity(12_000);
    let mut sections = Vec::new();
    for layout in ["small", "mixed", "large"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let ns = measure(run, &list, &mut out, &mut counts);
                println!("{layout:<6} n={n:>6}  {name:<21} {ns:>10.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
