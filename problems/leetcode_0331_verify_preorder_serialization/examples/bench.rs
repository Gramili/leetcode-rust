//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0331_verify_preorder_serialization --example bench`
//!
//! n je broj čvorova stabla čiji se zapis proverava. Tekst ima najviše 10^4
//! znakova, a to je oko 2.000 čvorova sa vrednostima do 100. Rasporedi:
//! - `random`: ispravan zapis stabla nasumičnog oblika;
//! - `chain`: ispravan zapis lanca u kom svaki čvor ima samo levo dete;
//! - `short`: iza prve desetine delova je stablo već celo, pa je ostatak višak.
//!
//! `split` nije na stranici kao rešenje: `free_spots` koji tekst seče na delove.

use leetcode_0331_verify_preorder_serialization::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 2_000];
const ROUNDS: usize = 15;

/// Isti brojač, ali se tekst seče na delove, kao u ostala dva rešenja.
fn split(preorder: String) -> bool {
    let mut free = 1;
    for part in preorder.split(',') {
        if free == 0 {
            return false;
        }
        free += if part == "#" { -1 } else { 1 };
    }
    free == 0
}

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn grow(n: usize, chain: bool, random: &mut Random, parts: &mut Vec<String>) {
    if n == 0 {
        parts.push("#".to_string());
        return;
    }
    parts.push(random.below(101).to_string());
    let left = if chain { n - 1 } else { random.below(n) };
    grow(left, chain, random, parts);
    grow(n - 1 - left, chain, random, parts);
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let mut parts = Vec::new();
    if layout == "short" {
        grow(n / 10, false, random, &mut parts);
        grow(n - n / 10, false, random, &mut parts);
    } else {
        grow(n, layout == "chain", random, &mut parts);
    }
    parts.join(",")
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 1_000.min(1 + 100_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                let texts: Vec<String> = (0..size).map(|_| text(layout, n, &mut random)).collect();
                let start = Instant::now();
                let answers = texts.into_iter().map(|t| solve(black_box(t)));
                let good = answers.filter(|&ok| ok).count();
                spent += start.elapsed();
                calls += size as u32;
                assert_eq!(good, if layout == "short" { 0 } else { size });
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "chain", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("split", split as Solver)]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>5}  {name:<11} {ns:>10.1} ns");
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
