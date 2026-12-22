//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0155_min_stack --example bench`
//!
//! n je najveća dubina steka. Jedan krug pravi nov stek i izvrši 5n
//! naredbi: n puta push, getMin i top, pa n puta getMin i pop. Upisuje se
//! vreme po jednoj naredbi (uz pravljenje i brisanje steka).
//! - `random`: nasumične vrednosti iz celog opsega i32;
//! - `falling`: svaka nova vrednost je manja od svih, pa je nov minimum.

use leetcode_0155_min_stack::{Op, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;

fn ops(layout: &str, n: usize) -> Vec<Op> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    let mut list = Vec::with_capacity(5 * n);
    for i in 0..n {
        let val = match layout {
            "random" => (next() >> 16) as i32,
            _ => i32::MAX - i as i32,
        };
        list.extend([Op::Push(val), Op::GetMin, Op::Top]);
    }
    for _ in 0..n {
        list.extend([Op::GetMin, Op::Pop]);
    }
    list
}

/// Medijana po naredbi, u nanosekundama.
fn measure(run: Runner, ops: &[Op]) -> f64 {
    // Sitni oslobođeni komadi se spoje pre merenja.
    drop(black_box(vec![0u8; 100_000]));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(8) {
                let start = Instant::now();
                black_box(run(black_box(ops)));
                spent += start.elapsed();
                calls += ops.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "falling"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = ops(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                // Prolaz kroz ceo stek za svaki getMin je za 30.000
                // elemenata predugačak; to se vidi i na manjim n.
                if name == "scan_min" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(run, &list));
                println!("{layout:<7}  n={n:>6}  {name:<13} {ns:>10.1} ns/naredbi");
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
