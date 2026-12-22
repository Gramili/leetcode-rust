//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0097_interleaving_string --example bench`
//!
//! Prve dve reči imaju po n slova; zadatak dozvoljava do 100.
//! - `many`: pravo preplitanje reči od slova a, b i c;
//! - `distinct`: pravo preplitanje reči od svih 26 slova;
//! - `dead_end`: sve je slovo a, a poslednje ne odgovara, pa je odgovor ne.

use leetcode_0097_interleaving_string::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [2, 5, 10, 20, 50, 100];
const ROUNDS: usize = 15;

type Words = (String, String, String);

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge reči, da
/// procesor ne nauči grananja napamet.
fn measure(solve: Solver, inputs: &[Words]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (a, b, c) in batch {
                    black_box(solve(black_box(a), black_box(b), black_box(c)));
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
    for layout in ["many", "distinct", "dead_end"] {
        let letters = match layout {
            "many" => 3,
            "distinct" => 26,
            _ => 1,
        };
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (20_000 / n).clamp(200, 1_000);
            let inputs: Vec<Words> = (0..count)
                .map(|_| {
                    let mut word = || -> String {
                        (0..n)
                            .map(|_| (b'a' + random(letters) as u8) as char)
                            .collect()
                    };
                    let (a, b) = (word(), word());
                    let (mut x, mut y, mut c) = (a.chars(), b.chars(), String::new());
                    while c.len() < 2 * n {
                        c.extend(if random(2) == 0 { x.next() } else { y.next() });
                    }
                    if layout == "dead_end" {
                        c.pop();
                        c.push('z');
                    }
                    (a, b, c)
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 10 && layout != "distinct" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name == "brute_force" && n == 10 && layout == "dead_end";
                let ns = measure(solve, &inputs[..if slow { 10 } else { count }]);
                println!("{layout:<9} n={n:>4}  {name:<14} {ns:>13.1} ns");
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
