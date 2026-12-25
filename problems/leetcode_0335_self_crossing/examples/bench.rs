//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0335_self_crossing --example bench`
//!
//! n je broj deonica (zadatak dozvoljava do 100.000). Oblici, svi osim
//! poslednjeg bez preseka, pa se čita ceo niz:
//! - `grow`: spirala se stalno širi;
//! - `shrink`: stalno se skuplja;
//! - `random`: slučajne dužine, presek je posle nekoliko deonica.
//!
//! `last_three` nije rešenje sa stranice: to je gruba sila koja, umesto sa
//! svim ranijim, poredi samo sa deonicama tri, četiri i pet mesta ranije.

use leetcode_0335_self_crossing::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn last_three(distance: Vec<i32>) -> bool {
    let mut last = [(0, 0, 0, 0); 5];
    let (mut x, mut y) = (0_i64, 0_i64);
    for (i, &d) in distance.iter().enumerate() {
        let (a, b) = (x, y);
        match i % 4 {
            0 => y += i64::from(d),
            1 => x -= i64::from(d),
            2 => y -= i64::from(d),
            _ => x += i64::from(d),
        }
        let new = (a.min(x), a.max(x), b.min(y), b.max(y));
        for back in 3..=i.min(5) {
            let old = last[(i - back) % 5];
            if new.0 <= old.1 && old.0 <= new.1 && new.2 <= old.3 && old.2 <= new.3 {
                return true;
            }
        }
        last[i % 5] = new;
    }
    false
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji put.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    // Kod slučajnih je poziv kratak, a pravljenje ulaza dugo.
    let least = Duration::from_micros(if layout == "random" { 100 } else { 3_000 });
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < least {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let shift = 1 + below(1_000);
                        (0..n)
                            .map(|i| {
                                (match layout {
                                    "grow" => shift + i / 2,
                                    "shrink" => shift + (n - i) / 2,
                                    _ => 1 + below(100_000),
                                }) as i32
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for distance in inputs {
                    let answer = black_box(solve(black_box(distance)));
                    assert!(layout == "random" || !answer);
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["grow", "shrink", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Odgovor stigne posle nekoliko članova, a pravljenje ulaza traje.
            if layout == "random" && n > 10_000 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("last_three", last_three as Solution)])
            {
                // Kvadratno kad preseka nema: preko 10.000 predugo traje.
                if name == "every_pair" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
