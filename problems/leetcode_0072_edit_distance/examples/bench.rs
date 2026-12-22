//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0072_edit_distance --example bench`
//!
//! Obe reči imaju oko n slova; zadatak dozvoljava do 500. Tri rasporeda:
//! - `random`: nasumične reči, pa je rastojanje veliko;
//! - `typos`: druga je kopija prve sa izmenom na oko svakih 20 slova;
//! - `short`: druga je nasumična i ima desetinu dužine prve.

use leetcode_0072_edit_distance::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 5, 10, 30, 100, 200, 500];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge reči, da
/// procesor ne nauči napamet gde se slova poklapaju.
fn measure(solve: Solver, inputs: &[(String, String)]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(4) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (a, b) in batch {
                    black_box(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += inputs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut random = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut sections = Vec::new();
    for layout in ["random", "typos", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (20_000 / n).clamp(40, 1_000);
            let mut letter = || (b'a' + random(26) as u8) as char;
            let words: Vec<String> = (0..count)
                .map(|_| (0..n).map(|_| letter()).collect())
                .collect();
            let inputs: Vec<(String, String)> = words
                .into_iter()
                .map(|word| {
                    let length = if layout == "short" { n.div_ceil(10) } else { n };
                    let other = if layout == "typos" {
                        let mut copy = String::new();
                        for c in word.chars() {
                            let fresh = (b'a' + random(26) as u8) as char;
                            match random(60) {
                                0 => {}
                                1 => copy.push(fresh),
                                2 => copy.extend([c, fresh]),
                                _ => copy.push(c),
                            }
                        }
                        copy.truncate(500);
                        copy
                    } else {
                        (0..length)
                            .map(|_| (b'a' + random(26) as u8) as char)
                            .collect()
                    };
                    (word, other)
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 10 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let some = if name == "brute_force" && n == 10 {
                    20
                } else {
                    count
                };
                let ns = measure(solve, &inputs[..some]);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
