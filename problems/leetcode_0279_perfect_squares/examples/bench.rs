//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0279_perfect_squares --example bench`
//!
//! Brojevi su slučajni, od 4n/5 do n, i svaki poziv dobija drugi.
//! Rasporedi: `any` su svi, `three` samo oni čiji je odgovor 3 (najgori za
//! `four_squares`), a `four` samo oni sa odgovorom 4 (najgori za `layers`).
//!
//! Još dva načina nisu rešenja sa stranice: `roots` umesto dva korena što
//! idu jedan ka drugom za svako `a` računa koren ostatka, a `ready` samo
//! čita iz tabele napravljene jednom, pre merenja.

use leetcode_0279_perfect_squares::{SOLUTIONS, Solution, four_squares};
use std::hint::black_box;
use std::sync::OnceLock;
use std::time::Instant;

const SIZES: [i32; 6] = [30, 100, 500, 1_000, 5_000, 10_000];
const CALLS: usize = 4_096;
const ROUNDS: usize = 15;

fn roots(n: i32) -> i32 {
    let is_square = |x: i32| {
        let root = f64::from(x).sqrt() as i32;
        root * root == x
    };
    let mut core = n;
    while core % 4 == 0 {
        core /= 4;
    }
    if core % 8 == 7 {
        return 4;
    }
    if is_square(core) {
        return 1;
    }
    let mut small = (1..).map(|a| a * a).take_while(|&s| 2 * s <= core);
    if small.any(|s| is_square(core - s)) {
        2
    } else {
        3
    }
}

static READY: OnceLock<Vec<i32>> = OnceLock::new();

fn ready(n: i32) -> i32 {
    let make = || (0..=10_000).map(|i| roots(i.max(1))).collect();
    READY.get_or_init(make)[n as usize]
}

fn inputs(layout: &str, size: i32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 11
    };
    let low = size * 4 / 5;
    // i za najmanje n opseg (od 24 do 30) ima i trojke i četvorku
    let mut out = Vec::new();
    while out.len() < CALLS {
        let n = low + (next() % (size - low + 1) as u64) as i32;
        let wanted = match layout {
            "three" => Some(3),
            "four" => Some(4),
            _ => None,
        };
        if wanted.is_none_or(|count| four_squares::num_squares(n) == count) {
            out.push(n);
        }
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, inputs: &[i32]) -> f64 {
    // za sporo rešenje je dovoljan deo ulaza
    let start = Instant::now();
    for &n in &inputs[..16] {
        black_box(solve(black_box(n)));
    }
    let once = start.elapsed().as_nanos().max(16) as usize / 16;
    let used = &inputs[..(15_000_000 / once).clamp(32, CALLS)];

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &n in used {
                black_box(solve(black_box(n)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    for n in 1..=10_000 {
        assert_eq!(roots(n), four_squares::num_squares(n), "n = {n}");
        assert_eq!(ready(n), four_squares::num_squares(n), "n = {n}");
    }

    let mut sections = Vec::new();
    for layout in ["any", "three", "four"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("roots", roots as Solution), ("ready", ready as Solution)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<6} n={size:>6}  {name:<14} {ns:>12.1} ns");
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
