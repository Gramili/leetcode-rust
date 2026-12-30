//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0456_132_pattern --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 200.000). Rasporedi:
//! - `rising`: niz samo raste, pa obrasca nema i na steku su na kraju svi;
//! - `without`: slučajan raspored u kom obrasca nema, pa se čita sve;
//! - `random`: slučajni brojevi, u kojima se obrazac nađe skoro odmah.

use leetcode_0456_132_pattern::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 200_000];
const LAYOUTS: [&str; 3] = ["rising", "without", "random"];
const ROUNDS: usize = 11;

/// Kad obrasca nema, tri petlje i dve petlje brzo postanu prespore.
fn too_slow(name: &str, layout: &str, n: usize) -> bool {
    match name {
        "all_triples" => layout != "random" && n > 1_000,
        "lowest_left" => layout != "random" && n > 10_000,
        _ => false,
    }
}

/// Pozivi od desetina milisekundi se mere tri puta, a ostali jedanaest.
fn long_call(name: &str, layout: &str, n: usize) -> bool {
    layout != "random"
        && (name == "all_triples" && n >= 1_000 || name == "lowest_left" && n >= 10_000)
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

fn numbers(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    match layout {
        "rising" => {
            // Koraci su slučajni, da svaki poziv ima druge brojeve.
            let mut at = -1_000_000_000;
            let mut next = || {
                at += 1 + random.below(2_000_000_000 / n) as i32;
                at
            };
            (0..n).map(|_| next()).collect()
        }
        "without" => without_pattern(n, random),
        _ => (0..n)
            .map(|_| (random.below(2_000_000_001) as i64 - 1_000_000_000) as i32)
            .collect(),
    }
}

/// Obrasca nema tačno kad su, oko najvećeg broja, svi levo veći od svih
/// desno, i kad isto važi za svaku od te dve strane posebno.
fn without_pattern(n: usize, random: &mut Random) -> Vec<i32> {
    let mut nums = vec![0; n];
    // (prvo mesto, broj mesta, najmanja vrednost)
    let mut parts = vec![(0, n, 0)];
    while let Some((at, len, low)) = parts.pop() {
        if len == 0 {
            continue;
        }
        let before = random.below(len);
        let after = len - 1 - before;
        nums[at + before] = (low + len - 1) as i32;
        parts.push((at, before, low + after));
        parts.push((at + before + 1, after, low));
    }
    nums
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(4) && tries < 25 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let inputs: Vec<Vec<i32>> =
                    (0..size).map(|_| numbers(layout, n, &mut random)).collect();
                let start = Instant::now();
                for input in inputs {
                    black_box(solve(black_box(input)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

/// Pre merenja se sva rešenja slože na istom ulazu.
fn agree(layout: &str, n: usize) {
    let input = numbers(layout, n, &mut Random(77));
    let want = SOLUTIONS[3].1(input.clone());
    for (name, solve) in SOLUTIONS {
        if !too_slow(name, layout, n) {
            assert!(solve(input.clone()) == want, "{name}, {layout}, {n}");
        }
    }
}

fn main() {
    // Pomoćni procesi samo mere; provera bi im razbacala memoriju.
    let first_process = std::env::var("BENCH_ONLY").is_err();
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            if first_process {
                agree(layout, n);
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if too_slow(name, layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let rounds = if long_call(name, layout, n) {
                    3
                } else {
                    ROUNDS
                };
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n, rounds));
                println!("{layout:<8} n={n:>6}  {name:<18} {ns:>13.1} ns");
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
