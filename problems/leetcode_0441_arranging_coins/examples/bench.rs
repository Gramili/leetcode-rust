//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0441_arranging_coins --example bench`
//!
//! Ovde je n sam broj novčića. Dva rasporeda ulaza:
//! - `random`: slučajan broj od n / 2 do n;
//! - `edge`: tačno pune stepenice, ili jedan novčić manje, pola-pola.
//!
//! Još dva načina nisu rešenja sa stranice: `isqrt` je ista formula sa
//! celobrojnim korenom iz standardne biblioteke, a `bisect_all` binarna
//! pretraga koja i za mali n kreće od 65.535 redova.

use leetcode_0441_arranging_coins::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 10] = [
    1,
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    i32::MAX,
];

fn isqrt(n: i32) -> i32 {
    ((8 * u64::from(n.unsigned_abs()) + 1).isqrt() as i32 - 1) / 2
}

fn bisect_all(n: i32) -> i32 {
    let (mut low, mut high) = (1_u32, 65_535);
    while low < high {
        let middle = (low + high).div_ceil(2);
        if middle * (middle + 1) / 2 <= n as u32 {
            low = middle;
        } else {
            high = middle - 1;
        }
    }
    low as i32
}

const CALLS: usize = 4_096;
const ROUNDS: usize = 25;

/// Svaki poziv dobija drugačiji broj, da procesor ne nauči grananja.
fn inputs(layout: &str, size: i32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 11
    };
    (0..CALLS)
        .map(|_| {
            let n = size - (next() % (size as u64 / 2 + 1)) as i32;
            if layout == "random" {
                return n.max(1);
            }
            let k = i64::from(isqrt(n.max(1)));
            ((k * (k + 1) / 2) as i32 - (next() % 2) as i32).max(1)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, inputs: &[i32]) -> f64 {
    // Za spora rešenja je dovoljan deo ulaza.
    let start = Instant::now();
    for &x in &inputs[..16] {
        black_box(solve(black_box(x)));
    }
    let once = start.elapsed().as_nanos().max(16) as usize / 16;
    let used = &inputs[..(8_000_000 / once).clamp(64, CALLS)];

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &x in used {
                black_box(solve(black_box(x)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "edge"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("isqrt", isqrt as Solution),
                ("bisect_all", bisect_all as Solution),
            ]) {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={size:>11}  {name:<14} {ns:>10.1} ns");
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
