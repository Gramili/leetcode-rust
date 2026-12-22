//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0067_add_binary --example bench`
//!
//! Ovde je n broj cifara dužeg broja. Tri rasporeda ulaza:
//! - `equal`: oba broja imaju n nasumičnih cifara;
//! - `short`: prvi ima n nasumičnih cifara, a drugi jednu desetinu toga;
//! - `carry`: same jedinice plus 1, pa prenos prođe kroz ceo broj.

use leetcode_0067_add_binary::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 10, 30, 100, 300, 1_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge cifre, da
/// procesor ne nauči napamet gde se prenosi. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut random = |length: usize| -> String {
        (0..length)
            .map(|i| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                if i == 0 || state >> 63 == 1 { '1' } else { '0' }
            })
            .collect()
    };
    let size = 1_000.min(1 + 200_000 / n);
    let inputs: Vec<(String, String)> = (0..size)
        .map(|_| match layout {
            "equal" => (random(n), random(n)),
            "short" => (random(n), random(n.div_ceil(10))),
            _ => ("1".repeat(n), "1".into()),
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(size);
                // Sat oko celog kruga: jedno čitanje košta oko 1,2 µs.
                let start = Instant::now();
                for (a, b) in batch {
                    results.push(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["equal", "short", "carry"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Kvadratno: za 10 000 cifara po sto miliona koraka.
                if layout == "carry" && name == "xor_and" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<5} n={n:>6}  {name:<14} {ns:>12.1} ns");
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
