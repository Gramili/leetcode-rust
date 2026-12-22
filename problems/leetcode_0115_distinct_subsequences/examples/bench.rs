//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0115_distinct_subsequences --example bench`
//!
//! Duža reč ima n slova, a tražena n / 2; zadatak dozvoljava do 1000.
//! - `many`: slova su slučajna, od a do z;
//! - `few`: slučajna slova a i b, pa se polovina mesta poklapa;
//! - `same`: sve je slovo a, pa se poklapa svako mesto.
//!
//! Broj načina se u drugom i trećem rasporedu ne sabira u 32 bita, pa tu
//! rešenja vraćaju ostatak. Posao je isti kao za ulaz koji staje.

use leetcode_0115_distinct_subsequences::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [4, 10, 20, 50, 100, 300, 1000];
const ROUNDS: usize = 11;

type Words = (String, String);

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge reči, da
/// procesor ne nauči grananja napamet.
fn measure(solve: Solver, inputs: &[Words]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (s, t) in batch {
                    black_box(solve(black_box(s), black_box(t)));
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
    for layout in ["many", "few", "same"] {
        let letters = match layout {
            "many" => 26,
            "few" => 2,
            _ => 1,
        };
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (20_000 / n).clamp(20, 1_000);
            let inputs: Vec<Words> = (0..count)
                .map(|_| {
                    let mut word = |length: usize| -> String {
                        (0..length)
                            .map(|_| (b'a' + random(letters) as u8) as char)
                            .collect()
                    };
                    (word(n), word(n / 2))
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name == "brute_force" && n == 20;
                let ns = measure(solve, &inputs[..if slow { 10 } else { count }]);
                println!("{layout:<6} n={n:>5}  {name:<14} {ns:>13.1} ns");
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
