//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0218_the_skyline_problem --example bench`
//!
//! n je broj zgrada (zadatak dozvoljava do 10.000). Rasporedi:
//! - `few`: uske zgrade, u svakom trenutku ih linija seče oko pet;
//! - `many`: široke zgrade, linija ih seče oko četvrtine;
//! - `pyramid`: svaka sledeća je uža i viša, pa je svaka ivica nova tačka.

use leetcode_0218_the_skyline_problem::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let mut buildings: Vec<[i32; 3]> = (0..n)
        .map(|i| {
            if layout == "pyramid" {
                // Koraci su nasumični, a redosled ivica uvek isti.
                let (i, n) = (i as i32 * 10, n as i32 * 10);
                return [i + random.below(10), 3 * n - i - random.below(10), i + 1];
            }
            let left = random.below(n * 20);
            let width = if layout == "few" { 200 } else { n * 10 };
            [
                left,
                left + 1 + random.below(width),
                1 + random.below(1_000_000),
            ]
        })
        .collect();
    buildings.sort_unstable_by_key(|b| b[0]);
    buildings.iter().map(|b| b.to_vec()).collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge zgrade.
/// Oslobađanje ulaza je u vremenu, jednako za sva rešenja; rezultata nije.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (10_000 / n).clamp(1, 200);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for buildings in batch {
                    results.push(solve(black_box(buildings)));
                }
                spent += start.elapsed();
                calls += size;
                black_box(results);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["few", "many", "pyramid"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Kvadratno: 20.000 ivica puta 10.000 zgrada.
                if name == "brute_force" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>12.1} ns");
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
