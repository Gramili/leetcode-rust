//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0157_read_n_chars_read4 --example bench`
//!
//! `n` je broj traženih znakova (do 1.000 po zadatku). Svaki poziv dobija
//! drugi fajl i n umanjen za 0 do 3, da se ostatak deljenja sa 4 menja i
//! procesor ne nauči grananja napamet.
//! - `same`: fajl ima tačno n znakova;
//! - `max_file`: fajl ima 497 do 500 znakova, najviše što zadatak dozvoljava,
//!   bez obzira na n.

use leetcode_0157_read_n_chars_read4::{Reader4, Runner, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [4, 10, 30, 100, 300, 500, 1_000];
const ROUNDS: usize = 15;
const BATCH: usize = 256;

fn inputs(layout: &str, n: usize) -> Vec<(Vec<u8>, usize)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut next = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..BATCH)
        .map(|_| {
            let want = n - next(4.min(n));
            let len = if layout == "same" {
                want
            } else {
                500 - next(4)
            };
            let file = (0..len).map(|_| b'a' + next(26) as u8).collect();
            (file, want)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(run: Runner, list: &[(Vec<u8>, usize)], buf: &mut [u8]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(2) {
                let start = Instant::now();
                for (file, n) in list {
                    let mut src = Reader4::new(black_box(file));
                    black_box(run(&mut src, &mut *buf, black_box(*n)));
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
    let mut buf = vec![0u8; 1_000];
    let mut sections = Vec::new();
    for layout in ["same", "max_file"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let ns = measure(run, &list, &mut buf);
                println!("{layout:<8} n={n:>5}  {name:<19} {ns:>10.1} ns");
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
