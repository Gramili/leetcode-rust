//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0362_design_hit_counter --example bench`
//!
//! n je prosečan broj pogodaka u 300 sekundi, a razmaci su slučajni. Meri
//! se vreme po pozivu, na 30.000 poziva.
//! - `reads`: posle svakog pogotka jedno pitanje;
//! - `writes`: jedno pitanje na sto pogodaka;
//! - `short`: kao `reads`, ali sa novom strukturom posle svakih 300
//!   poziva, koliko ih zadatak dozvoljava.
//!
//! `ring_total` nije rešenje sa stranice: kružni bafer sa tekućim zbirom,
//! koji pri svakom pozivu isprazni sekunde koje su u međuvremenu istekle.

use leetcode_0362_design_hit_counter::{all_hits, ring_buffer, second_counts};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

mod ring_total {
    pub struct HitCounter {
        counts: Vec<i32>,
        last: i32,
        total: i32,
    }

    impl HitCounter {
        pub fn new() -> Self {
            Self {
                counts: vec![0; 300],
                last: 0,
                total: 0,
            }
        }

        fn advance(&mut self, now: i32) {
            for second in self.last + 1..=now.min(self.last + 300) {
                let old = std::mem::take(&mut self.counts[second as usize % 300]);
                self.total -= old;
            }
            self.last = now;
        }

        pub fn hit(&mut self, timestamp: i32) {
            self.advance(timestamp);
            self.counts[timestamp as usize % 300] += 1;
            self.total += 1;
        }

        pub fn get_hits(&mut self, timestamp: i32) -> i32 {
            self.advance(timestamp);
            self.total
        }
    }
}

/// Pozivi: sekunda, i da li je pitanje.
type Runner = fn(&[(i32, bool)]);

macro_rules! runner {
    ($module:ident) => {{
        fn run(calls: &[(i32, bool)]) {
            #[allow(unused_mut)]
            let mut counter = $module::HitCounter::new();
            for &(time, ask) in calls {
                if ask {
                    black_box(counter.get_hits(time));
                } else {
                    counter.hit(time);
                }
            }
            black_box(&counter);
        }
        (stringify!($module), run as Runner)
    }};
}

/// Medijana po jednom pozivu, u nanosekundama.
fn measure(run: Runner, layout: &str, density: usize, count: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let every = if layout == "reads" { 2 } else { 101 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut total) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(15) {
                // Više kratkih tokova odjednom, da sat ne utiče na rezultat.
                let streams: Vec<Vec<(i32, bool)>> = (0..30_000 / count)
                    .map(|_| {
                        let mut time = 1.0;
                        (0..count)
                            .map(|i| {
                                let ask = i % every == every - 1;
                                if !ask {
                                    state ^= state << 13;
                                    state ^= state >> 7;
                                    state ^= state << 17;
                                    let part = (state >> 20) % 2_000;
                                    time += part as f64 / 1_000.0 * 300.0 / density as f64;
                                }
                                (time as i32, ask)
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for calls in &streams {
                    run(black_box(calls));
                }
                spent += start.elapsed();
                total += streams.len() * count;
            }
            spent.as_nanos() as f64 / total as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [
        runner!(all_hits),
        runner!(second_counts),
        runner!(ring_buffer),
        runner!(ring_total),
    ];
    let mut sections = Vec::new();
    for (layout, count) in [("reads", 30_000), ("writes", 30_000), ("short", 300)] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let mix = if layout == "writes" {
                    "writes"
                } else {
                    "reads"
                };
                let ns = in_fresh_process(&id, || measure(run, mix, n, count));
                println!("{layout:<6} n={n:>6}  {name:<13} {ns:>8.1} ns po pozivu");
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
