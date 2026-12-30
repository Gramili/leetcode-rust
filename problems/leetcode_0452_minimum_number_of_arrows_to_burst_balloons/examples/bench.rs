//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0452_minimum_number_of_arrows_to_burst_balloons --example bench`
//!
//! n je broj balona (zadatak dozvoljava do 100.000), a osa je skoro ceo `i32`.
//! Rasporedi, svaki sa slučajnim redosledom osim trećeg:
//! - `short`: prosečna dužina je kao dva prosečna razmaka, pa strela ima mnogo;
//! - `long`: svaki pokriva bar četvrtinu ose, pa su dovoljne najviše četiri
//!   strele;
//! - `sorted`: kao `short`, ali su već uređeni po početku.

use leetcode_0452_minimum_number_of_arrows_to_burst_balloons::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 3] = ["short", "long", "sorted"];
const ROUNDS: usize = 11;
/// Preko ovoga bi kvadratno rešenje trajalo sekundama po pozivu.
const LARGEST_SLOW: usize = 10_000;

/// Prvo je kvadratno uvek, a drugo samo kad treba mnogo strela.
fn too_slow(name: &str, layout: &str, n: usize) -> bool {
    let quadratic = name == "disjoint_chain" || name == "repeated_scan" && layout != "long";
    quadratic && n > LARGEST_SLOW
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

fn balloons(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    const AXIS: usize = 4_000_000_000;
    let mut spans: Vec<[i32; 2]> = (0..n)
        .map(|_| {
            let (start, length) = if layout == "long" {
                let length = AXIS / 4 + random.below(AXIS / 4);
                (random.below(AXIS / 4 * 3), length)
            } else {
                (random.below(AXIS), 1 + random.below(4 * AXIS / n))
            };
            let end = (start + length).min(AXIS);
            [start, end].map(|x| (x as i64 - 2_000_000_000) as i32)
        })
        .collect();
    if layout == "sorted" {
        spans.sort_unstable();
    }
    // Tek sada se zauzima memorija, pa redosled u njoj prati redosled na
    // spisku. Inače bi uređen ulaz bio razbacan, i zato sporiji.
    spans.iter().map(|span| span.to_vec()).collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge balone.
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
                let inputs: Vec<Vec<Vec<i32>>> = (0..size)
                    .map(|_| balloons(layout, n, &mut random))
                    .collect();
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
    let input = balloons(layout, n, &mut Random(77));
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
                let rounds = if name == SOLUTIONS[0].0 && n >= 10_000 {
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
