//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0091_decode_ways --example bench`
//!
//! `n` je broj cifara; zadatak dozvoljava do 100, a odgovor staje u i32.
//! - `mixed`: nasumične cifre od 1 do 9, uz poneko 10 ili 20;
//! - `dense`: prvih 40 cifara su jedinice i dvojke, dakle najviše načina;
//! - `zeros`: 10 i 20 pomešano sa običnim ciframa, pa je nula mnogo.

use leetcode_0091_decode_ways::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 20, 30, 50, 100];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugi tekst, da
/// procesor ne nauči grananja napamet.
fn measure(solve: Solver, inputs: &[String]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for s in batch {
                    black_box(solve(black_box(s)));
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
    for layout in ["mixed", "dense", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut text = || {
                let mut s = String::new();
                while s.len() < n {
                    let room = n - s.len() >= 2;
                    match layout {
                        "dense" if s.len() < 40 => s.push(['1', '2'][random(2)]),
                        "dense" => s.push((b'3' + random(7) as u8) as char),
                        _ if room && random(if layout == "zeros" { 2 } else { 12 }) == 0 => {
                            s.push_str(["10", "20"][random(2)]);
                        }
                        _ => s.push((b'1' + random(9) as u8) as char),
                    }
                }
                s
            };
            let inputs: Vec<String> = (0..1_000).map(|_| text()).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 30 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name == "brute_force" && layout == "dense" && n >= 20;
                let ns = measure(solve, &inputs[..if slow { 20 } else { 1_000 }]);
                println!("{layout:<6} n={n:>4}  {name:<17} {ns:>13.1} ns");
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
