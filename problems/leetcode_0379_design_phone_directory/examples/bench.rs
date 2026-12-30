//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0379_design_phone_directory --example bench`
//!
//! n je broj telefonskih brojeva, a vreme je po pozivu.
//! - `full`: skoro sve je izdato; vrati se slučajan broj, pa se izda jedan;
//! - `half`: isto to dok je izdata polovina brojeva;
//! - `whole`: ceo život imenika: napravi ga, izdaj sve, vrati sve slučajnim
//!   redom i odbaci ga.

use leetcode_0379_design_phone_directory::{bit_tree, linked_slots, queue_and_flags, scan_flags};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

type Runner = fn(&str, usize) -> f64;

/// Xorshift: dovoljno slučajan za izbor broja koji se vraća.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

macro_rules! runner {
    ($module:ident) => {{
        /// Medijana po jednom pozivu, u nanosekundama.
        fn measure(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls) = (Duration::ZERO, 0);
                    while spent < Duration::from_millis(10) {
                        if layout == "whole" {
                            let copies = (10_000 / n).max(1);
                            let mut order: Vec<i32> = (0..n as i32).collect();
                            for i in (1..n).rev() {
                                order.swap(i, random.below(i + 1));
                            }
                            let start = Instant::now();
                            for _ in 0..copies {
                                let mut directory = $module::PhoneDirectory::new(n as i32);
                                for _ in 0..n {
                                    black_box(directory.get());
                                }
                                for &number in black_box(&order) {
                                    directory.release(number);
                                }
                                black_box(directory.get());
                            }
                            spent += start.elapsed();
                            calls += copies * (2 * n + 1);
                            continue;
                        }
                        let mut directory = $module::PhoneDirectory::new(n as i32);
                        let taken = if layout == "full" { n } else { n / 2 };
                        // Koji su brojevi izdati; vraća se slučajan od njih.
                        let mut given: Vec<i32> = (0..n).map(|_| directory.get()).collect();
                        for i in (1..n).rev() {
                            given.swap(i, random.below(i + 1));
                        }
                        for number in given.drain(taken..) {
                            directory.release(number);
                        }
                        let picks: Vec<usize> = (0..10_000).map(|_| random.below(taken)).collect();
                        let start = Instant::now();
                        for &at in &picks {
                            directory.release(given[at]);
                            given[at] = directory.get();
                        }
                        spent += start.elapsed();
                        calls += 2 * picks.len();
                        black_box(&given);
                    }
                    spent.as_nanos() as f64 / calls as f64
                })
                .collect();
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Runner)
    }};
}

fn main() {
    let solutions = [
        runner!(scan_flags),
        runner!(queue_and_flags),
        runner!(linked_slots),
        runner!(bit_tree),
    ];
    let mut sections = Vec::new();
    for layout in ["full", "half", "whole"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<6} n={n:>6}  {name:<16} {ns:>9.2} ns po pozivu");
                fields.push(format!("\"{name}\": {ns:.2}"));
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
