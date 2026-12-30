//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0475_heaters --example bench`
//!
//! n je broj kuća (zadatak dozvoljava do 30.000), a mesta su slučajna, od 1
//! do 10^9. Rasporedi:
//! - `even`: grejalica ima koliko i kuća;
//! - `few`: grejalica je deset;
//! - `many`: grejalica je 30.000, ma koliko kuća bilo;
//! - `sorted`: kao `even`, ali su oba niza već uređena.

use leetcode_0475_heaters::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 30_000];
const LAYOUTS: [&str; 4] = ["even", "few", "many", "sorted"];
const ROUNDS: usize = 11;
const MOST: usize = 30_000;
/// Gruba sila se ne meri kad bi jedan poziv imao više poređenja od ovog.
const LARGEST_SLOW: usize = 100_000_000;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn places(&mut self, n: usize, sorted: bool) -> Vec<i32> {
        let mut places: Vec<i32> = (0..n)
            .map(|_| {
                self.0 ^= self.0 << 13;
                self.0 ^= self.0 >> 7;
                self.0 ^= self.0 << 17;
                1 + ((self.0 >> 20) % 1_000_000_000) as i32
            })
            .collect();
        if sorted {
            places.sort_unstable();
        }
        places
    }
}

fn heaters(layout: &str, n: usize) -> usize {
    match layout {
        "few" => 10,
        "many" => MOST,
        _ => n,
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let sorted = layout == "sorted";
    let houses = random.places(n, sorted);
    (houses, random.places(heaters(layout, n), sorted))
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugi ulaz.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (MOST / n.max(heaters(layout, n))).clamp(1, 500);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls, mut tries) = (Duration::ZERO, 0, 0);
            while spent < Duration::from_millis(4) && tries < 20 {
                tries += 1;
                let inputs: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (houses, heaters) in inputs {
                    black_box(solve(black_box(houses), black_box(heaters)));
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
    let (houses, heaters) = input(layout, n, &mut Random(77));
    let want = SOLUTIONS[1].1(houses.clone(), heaters.clone());
    for (name, solve) in SOLUTIONS {
        if name != "brute_force" || houses.len() * heaters.len() <= LARGEST_SLOW {
            let got = solve(houses.clone(), heaters.clone());
            assert_eq!(got, want, "{name}, {layout}, {n}");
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
                let work = n * heaters(layout, n);
                let slow = name == "brute_force";
                if slow && work > LARGEST_SLOW {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let rounds = if slow && work >= 10_000_000 {
                    3
                } else {
                    ROUNDS
                };
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n, rounds));
                println!("{layout:<8} n={n:>6}  {name:<16} {ns:>13.1} ns");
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
