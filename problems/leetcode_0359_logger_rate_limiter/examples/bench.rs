//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0359_logger_rate_limiter --example bench`
//!
//! n je broj poziva u deset sekundi, a poziva je uvek 10.000. Upisuje se
//! vreme po pozivu, sa pravljenjem i odbacivanjem strukture.
//! - `repeat`: 100 poruka koje se stalno vraćaju, slučajnim redom;
//! - `unique`: svaka poruka je drugačija, pa se sve ispisuju.

use leetcode_0359_logger_rate_limiter::{next_allowed, queue_window, scan_log, two_maps};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 10, 100, 1_000, 10_000];
const CALLS: usize = 10_000;
const ROUNDS: usize = 11;

type Runner = fn(Vec<(i32, String)>);

macro_rules! runner {
    ($module:ident) => {{
        fn run(stream: Vec<(i32, String)>) {
            let mut logger = $module::Logger::new();
            for (time, text) in stream {
                black_box(logger.should_print_message(time, text));
            }
        }
        (stringify!($module), run as Runner)
    }};
}

/// Medijana po jednom pozivu, u nanosekundama.
fn measure(run: Runner, layout: &str, density: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut total) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(20) {
                let stream: Vec<(i32, String)> = (0..CALLS)
                    .map(|i| {
                        state ^= state << 13;
                        state ^= state >> 7;
                        state ^= state << 17;
                        let id = (state >> 20) as usize;
                        let text = match layout {
                            "repeat" => format!("poruka broj {:08}", id % 100),
                            _ => format!("poruka broj {:08}", id % 1_000 * CALLS + i),
                        };
                        ((i * 10 / density) as i32, text)
                    })
                    .collect();
                let start = Instant::now();
                run(stream);
                spent += start.elapsed();
                total += CALLS;
            }
            spent.as_nanos() as f64 / total as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [
        runner!(scan_log),
        runner!(next_allowed),
        runner!(queue_window),
        runner!(two_maps),
    ];
    let mut sections = Vec::new();
    for layout in ["repeat", "unique"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>9.1} ns po pozivu");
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
