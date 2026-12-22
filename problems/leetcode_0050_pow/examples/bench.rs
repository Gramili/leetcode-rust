//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0050_pow --example bench`
//!
//! Ovde je n veličina izložioca. Dva rasporeda ulaza:
//! - `random`: nasumičan izložilac od n / 2 do n, drugačiji u svakom pozivu;
//! - `ones`: oblika 2^k - 1, najveći koji ne prelazi n. Svi bitovi su
//!   jedinice, pa kvadriranje ima najviše množenja.
//!
//! Na kraju ispisuje i najveću grešku u odnosu na `powf`.

use leetcode_0050_pow::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 10] = [
    1,
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    i32::MAX,
];
const CALLS: usize = 4_096;
const ROUNDS: usize = 15;

fn inputs(layout: &str, size: i32) -> Vec<(f64, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 11
    };
    (0..CALLS)
        .map(|_| {
            let n = if layout == "ones" {
                ((1_i64 << (i64::from(size) + 1).ilog2()) - 1) as i32
            } else {
                size - (next() % (size as u64 / 2 + 1)) as i32
            };
            // Osnova se bira tako da rezultat bude između e^-9 i e^9.
            let goal = (next() % 18_000) as f64 / 1_000.0 - 9.0;
            ((goal / f64::from(n)).exp(), n)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sledeći poziv ne čeka prethodni.
fn measure(solve: Solver, inputs: &[(f64, i32)]) -> f64 {
    // Za spora rešenja je dovoljan deo ulaza.
    let start = Instant::now();
    black_box(solve(inputs[0].0, inputs[0].1));
    let once = start.elapsed().as_nanos().max(1) as usize;
    let used = &inputs[..(20_000_000 / once).clamp(4, CALLS)];

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &(x, n) in used {
                black_box(solve(black_box(x), black_box(n)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Najveća relativna greška u odnosu na `powf` iz biblioteke.
fn worst_error(solve: Solver, inputs: &[(f64, i32)]) -> f64 {
    inputs
        .iter()
        .map(|&(x, n)| {
            let exact = x.powf(f64::from(n));
            ((solve(x, n) - exact) / exact).abs()
        })
        .fold(0.0, f64::max)
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "ones"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS {
                // Za deset miliona množenja po pozivu bi merenje trajalo predugo.
                if name == "repeated" && size > 1_000_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                let error = worst_error(solve, &inputs[..256]);
                println!("{layout:<7} n={size:>11}  {name:<10} {ns:>12.1} ns  greška {error:.1e}");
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
