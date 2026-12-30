//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0346_moving_average_from_data_stream --example bench`
//!
//! n je širina prozora (zadatak dozvoljava do 1.000). Upisuje se vreme po
//! jednom `next`, sa uračunatim pravljenjem i odbacivanjem strukture.
//! - `full`: kroz strukturu prođe 10.000 brojeva, najviše što zadatak
//!   dozvoljava, pa je prozor skoro sve vreme pun;
//! - `start`: prođe samo n brojeva, pa se prozor napuni tek na kraju.

use leetcode_0346_moving_average_from_data_stream::{prefix_sums, queue, ring_buffer, sum_again};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;

type Runner = fn(i32, &[i32]);

/// Kao u `lib.rs`, ali bez niza rezultata: on bi se merio uz rešenje.
macro_rules! runner {
    ($module:ident) => {{
        fn run(size: i32, stream: &[i32]) {
            let mut average = $module::MovingAverage::new(black_box(size));
            for &val in stream {
                black_box(average.next(val));
            }
        }
        (stringify!($module), run as Runner)
    }};
}

/// Medijana po jednom pozivu `next`, u nanosekundama.
fn measure(run: Runner, size: usize, calls: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let stream: Vec<i32> = (0..100_000)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % 200_001) as i32 - 100_000
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut total) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(8) {
                let start = Instant::now();
                for part in stream.chunks_exact(calls) {
                    run(size as i32, black_box(part));
                }
                spent += start.elapsed();
                total += stream.len() / calls * calls;
            }
            spent.as_nanos() as f64 / total as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [
        runner!(sum_again),
        runner!(prefix_sums),
        runner!(queue),
        runner!(ring_buffer),
    ];
    let mut sections = Vec::new();
    for layout in ["full", "start"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let calls = if layout == "full" { 10_000 } else { n };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, n, calls));
                println!("{layout:<5} n={n:>5}  {name:<12} {ns:>8.2} ns po pozivu");
                fields.push(format!("\"{name}\": {ns:.2}"));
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
