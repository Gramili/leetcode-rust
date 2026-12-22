//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0216_combination_sum_3 --example bench`
//!
//! Na osi je traženi zbir n, a raspored kaže koliko se cifara bira:
//! - `mixed`: k je u svakom pozivu slučajno, od 2 do 9;
//! - `three`: k = 3;
//! - `four`: k = 4, gde jedan zbir ima najviše izbora, dvanaest.
//!
//! Kad je k stalno, ponavlja se isti poziv, pa procesor grananja nauči
//! napamet. Zato postoji i `mixed`.

use leetcode_0216_combination_sum_3::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [i32; 6] = [10, 15, 20, 25, 30, 45];
const ROUNDS: usize = 15;
/// Malo poziva po krugu, da sve što tabela oslobodi stane u odlaganje.
const CALLS: usize = 8;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) % limit) as i32
    }
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje memorije se ne meri.
fn measure(solve: Solver, layout: &str, n: i32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(5) {
                let counts: [i32; CALLS] = std::array::from_fn(|_| match layout {
                    "three" => 3,
                    "four" => 4,
                    _ => 2 + random.below(8),
                });
                spent += without_free(|| {
                    let start = Instant::now();
                    for k in counts {
                        black_box(solve(black_box(k), black_box(n)));
                    }
                    start.elapsed()
                });
                calls += CALLS;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "three", "four"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<12} {ns:>10.1} ns");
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
