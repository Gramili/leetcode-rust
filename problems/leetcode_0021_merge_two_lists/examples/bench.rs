//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0021_merge_two_lists --example bench`
//!
//! Dva rasporeda ulaza, gde je n ukupan broj čvorova, po pola u svakoj listi:
//! - `random`: nasumične vrednosti, pa se liste stalno smenjuju;
//! - `blocks`: po deset uzastopnih čvorova rezultata je iz iste liste.

use leetcode_0021_merge_two_lists::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, pairs: &[[Vec<i32>; 2]]) -> f64 {
    let nodes = pairs[0][0].len() + pairs[0][1].len();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 64.min(1 + 20_000 / nodes);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Više različitih ulaza, da procesor ne zapamti jedan.
                let batch: Vec<_> = (0..size)
                    .map(|i| {
                        let [a, b] = &pairs[(calls as usize + i) % pairs.len()];
                        (list_from(a), list_from(b))
                    })
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (a, b) in batch {
                    results.push(black_box(solve(black_box(a), black_box(b))));
                }
                spent += start.elapsed();
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    let mut sections = Vec::new();
    for layout in ["random", "blocks"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let pairs: Vec<[Vec<i32>; 2]> = (0..64)
                .map(|_| {
                    if layout == "random" {
                        // Vrednosti kao u zadatku, od -100 do 100.
                        [n / 2, n - n / 2].map(|len| {
                            let mut v: Vec<i32> =
                                (0..len).map(|_| (next() % 201) as i32 - 100).collect();
                            v.sort_unstable();
                            v
                        })
                    } else {
                        // Desetine idu naizmenično; za n = 10 je cela jedna
                        // polovina ispred druge.
                        let run = 10.min(n / 2);
                        [0, 1].map(|who| {
                            (0..n)
                                .filter(|i| i / run % 2 == who)
                                .map(|i| i as i32)
                                .collect()
                        })
                    }
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &pairs));
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>12.1} ns");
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
