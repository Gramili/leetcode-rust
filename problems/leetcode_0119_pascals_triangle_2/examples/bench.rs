//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0119_pascals_triangle_2 --example bench`
//!
//! Ulaz je samo jedan broj, od 0 do 33. Dva rasporeda:
//! - `same`: uvek isti red n, pa procesor nauči broj krugova svake petlje;
//! - `mixed`: svaki poziv traži slučajan red od 0 do n.
//!
//! Sat se čita oko celog kruga, a odgovori se oslobađaju tek posle njega.
//! Pomoćnu memoriju svako rešenje i dalje oslobađa u toku merenja.

use leetcode_0119_pascals_triangle_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 9] = [1, 2, 4, 8, 12, 16, 20, 26, 33];
const ROUNDS: usize = 15;
/// Odgovori jednog kruga staju u keš, a čitanje sata se ne oseti.
const CALLS: usize = 500;

/// Po jedan poziv za svaki indeks; vraća samo vreme rešavanja.
fn batch(solve: Solver, indexes: &[i32]) -> Duration {
    let mut kept = Vec::with_capacity(indexes.len());
    let start = Instant::now();
    for &index in indexes {
        kept.push(solve(black_box(index)));
    }
    let spent = start.elapsed();
    drop(black_box(kept));
    spent
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, mut indexes: impl FnMut() -> Vec<i32>) -> f64 {
    batch(solve, &indexes());
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut done) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                spent += batch(solve, &indexes());
                done += CALLS;
            }
            spent.as_nanos() as f64 / done as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["same", "mixed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Isto seme za svako rešenje, pa svi dobijaju iste redove.
                let mut state = 0x2545_F491_4F6C_DD1D_u64;
                let mut next = || {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    ((state >> 20) % (n as u64 + 1)) as i32
                };
                let ns = measure(solve, || {
                    let pick = |_| if layout == "same" { n } else { next() };
                    (0..CALLS).map(pick).collect()
                });
                println!("{layout:<6} n={n:>3}  {name:<15} {ns:>10.1} ns");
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
