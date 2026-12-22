//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0284_peeking_iterator --example bench`
//!
//! n je broj elemenata u izvoru (zadatak dozvoljava do 1.000). Merenja:
//! - `ask`: za svaki element redom has_next, peek i next, do kraja;
//! - `plain`: samo next, n puta, bez ijednog pitanja;
//! - `first`: izvor kome svaki element traži računanje (oko 100 ns), a
//!   uzme se samo prvih pet, uz has_next i peek pre svakog.
//!
//! `standard` nije rešenje sa stranice: to je gotov `peekable()`.

use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

// Rešenja se ovde prevode ponovo, zajedno sa dodatkom. Kad se zovu iz
// biblioteke, a dodatak je u ovom fajlu, isti kod se prevede drugačije.
#[path = "../src/collect_all.rs"]
mod collect_all;
#[path = "../src/eager.rs"]
mod eager;
#[path = "../src/lazy.rs"]
mod lazy;

mod standard {
    use std::iter::Peekable;

    pub struct PeekingIterator<I: Iterator<Item = i32>>(Peekable<I>);

    impl<I: Iterator<Item = i32>> PeekingIterator<I> {
        pub fn new(source: I) -> Self {
            PeekingIterator(source.peekable())
        }
        pub fn peek(&mut self) -> i32 {
            *self.0.peek().expect("peek samo kad ima još")
        }
        #[allow(clippy::should_implement_trait)]
        pub fn next(&mut self) -> i32 {
            self.0.next().expect("next samo kad ima još")
        }
        pub fn has_next(&mut self) -> bool {
            self.0.peek().is_some()
        }
    }
}

/// Element čije pravljenje nešto košta, kao red koji mora da se raščlani.
fn costly(x: i32) -> i32 {
    let mut state = x as u64 | 1;
    for _ in 0..50 {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
    }
    // Bez ovoga prevodilac izbaci računanje elementa koji niko ne uzme, a
    // pravi izvor (fajl, mreža) taj posao ipak uradi.
    black_box((state >> 40) as i32)
}

type Runner = fn(&str, Vec<i32>) -> i32;

macro_rules! runner {
    ($module:ident) => {{
        fn run(layout: &str, values: Vec<i32>) -> i32 {
            let mut sum = 0i32;
            match layout {
                "ask" => {
                    #[allow(unused_mut)]
                    let mut iterator = $module::PeekingIterator::new(values.into_iter());
                    while iterator.has_next() {
                        // Pogled odlučuje šta se radi sa brojem.
                        let sign = if iterator.peek() % 2 == 0 { 1 } else { -1 };
                        sum = sum.wrapping_add(sign * iterator.next());
                    }
                }
                "plain" => {
                    let n = values.len();
                    let mut iterator = $module::PeekingIterator::new(values.into_iter());
                    for _ in 0..n {
                        sum = sum.wrapping_mul(3) ^ iterator.next();
                    }
                }
                _ => {
                    let source = values.into_iter().map(costly);
                    let mut iterator = $module::PeekingIterator::new(source);
                    for _ in 0..5 {
                        if !iterator.has_next() {
                            break;
                        }
                        let sign = if iterator.peek() % 2 == 0 { 1 } else { -1 };
                        sum = sum.wrapping_add(sign * (iterator.next() & 0xFFFF));
                    }
                }
            }
            sum
        }
        (stringify!($module), run as Runner)
    }};
}

/// Medijana po jednom iteratoru, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let size = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(4) && tries < 40 {
                tries += 1;
                let inputs: Vec<Vec<i32>> = (0..size)
                    .map(|_| (0..n).map(|_| 1 + below(1_000) as i32).collect())
                    .collect();
                let start = Instant::now();
                for values in inputs {
                    black_box(run(layout, black_box(values)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [
        runner!(collect_all),
        runner!(eager),
        runner!(lazy),
        runner!(standard),
    ];
    let mut sections = Vec::new();
    for layout in ["ask", "plain", "first"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<6} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
