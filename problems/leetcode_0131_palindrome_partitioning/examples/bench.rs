//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0131_palindrome_partitioning --example bench`
//!
//! Na osi je dužina teksta; zadatak dozvoljava do 16 slova. Tri rasporeda:
//! - `letters`: nasumična od 26 slova, pa podela je skoro uvek samo jedna;
//! - `two`: nasumična od dva slova, pa ima mnogo kratkih palindroma;
//! - `same`: sva slova ista, pa podela ima 2 na n - 1, najviše moguće.

use leetcode_0131_palindrome_partitioning::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [2, 4, 6, 8, 10, 12, 14, 16];
const ROUNDS: usize = 15;

/// `count` različitih tekstova u traženom rasporedu.
fn inputs(layout: &str, n: usize, count: usize) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let letters = match layout {
        "letters" => 26,
        "two" => 2,
        _ => 1,
    };
    (0..count)
        .map(|_| {
            (0..n)
                .map(|_| (b'a' + next(letters) as u8) as char)
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaza je deo rešenja i meri se.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po čitanju sata, a malo kad je rezultat velik.
    let count = if layout == "same" {
        (40_000 >> n).clamp(1, 500)
    } else {
        500
    };
    let inputs = inputs(layout, n, count);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for s in batch {
                    results.push(solve(black_box(s)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova, jer
    // se to nekim rešenjima desi, a nekim ne. Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["letters", "two", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>3}  {name:<17} {ns:>13.1} ns");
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
