//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0420_strong_password_checker --example bench`
//!
//! n je dužina lozinke (zadatak dozvoljava do 50). Rasporedi:
//! - `mixed`: nasumični znakovi iz cele azbuke, dugih nizova skoro da nema;
//! - `runs`: nizovi istog znaka, svaki dužine od 1 do 9;
//! - `same`: jedan isti znak od početka do kraja.

use leetcode_0420_strong_password_checker::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [5, 10, 20, 30, 40, 50];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    fn password(&mut self, layout: &str, n: usize) -> String {
        const SIGNS: &[u8] = b"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!";
        let mut text = String::with_capacity(n);
        while text.len() < n {
            let sign = char::from(SIGNS[self.below(SIGNS.len())]);
            let run = match layout {
                "mixed" => 1,
                "runs" => 1 + self.below(9),
                _ => n,
            };
            for _ in 0..run.min(n - text.len()) {
                text.push(sign);
            }
        }
        text
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = 256;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch).map(|_| random.password(layout, n)).collect();
                // Sporo rešenje se zaustavlja usred gomile, ali tek posle
                // bar šesnaest poziva, da jedna lozinka ne odluči.
                for part in inputs.chunks(16) {
                    let start = Instant::now();
                    for password in part {
                        black_box(solve(black_box(password.clone())));
                    }
                    spent += start.elapsed();
                    calls += part.len();
                    if spent > Duration::from_millis(3) {
                        break;
                    }
                }
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "runs", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>13.1} ns");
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
