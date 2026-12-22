//! Jedno merenje kroz n filtera. „plus“ i „granica“: svi su iste vrste, pa
//! može i generička funkcija. „mesano“: nasumične vrste, samo dyn i enum.
//! Svaki poziv dobija drugi od 16 spiskova.
//! `cargo run --release -p pat_dispatch --example bench`

use pat_dispatch::{closed, dynamic, generic};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
const SETS: usize = 16;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po pozivu, u nanosekundama. Poziv dobija redni broj spiska.
fn measure(mut call: impl FnMut(usize)) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut calls = SETS;
            loop {
                let start = Instant::now();
                for i in 0..calls {
                    call(i % SETS);
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / calls as f64;
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Mali generator slučajnih brojeva (xorshift).
fn next(seed: &mut u64) -> u64 {
    *seed ^= *seed << 13;
    *seed ^= *seed >> 7;
    *seed ^= *seed << 17;
    *seed
}

/// Vrsta i broj. Granica je mala, da proizvod ne pređe opseg.
fn step(seed: &mut u64, only: Option<u64>) -> (u64, i64) {
    match only.unwrap_or_else(|| next(seed) % 3) {
        0 => (0, 1 + (next(seed) % 9) as i64),
        // Posle množenja uvek može doći još množenja: 1 ne raste.
        1 => (1, 1),
        _ => (2, 1_000 + (next(seed) % 1_000) as i64),
    }
}

/// Generička funkcija nad spiskom jedne vrste.
fn same_kind<F: generic::Filter>(sets: &[Vec<(u64, i64)>], make: fn(i64) -> F) -> f64 {
    let same: Vec<Vec<F>> = sets
        .iter()
        .map(|set| set.iter().map(|&(_, x)| make(x)).collect())
        .collect();
    measure(|i| {
        black_box(generic::run(black_box(&same[i]), black_box(5_000)));
    })
}

fn main() {
    let mut sections = Vec::new();
    for (layout, only) in [("plus", Some(0)), ("granica", Some(2)), ("mesano", None)] {
        let mut rows = Vec::new();
        for n in [10, 100, 1_000, 10_000] {
            let mut seed = 7;
            let sets: Vec<Vec<(u64, i64)>> = (0..SETS)
                .map(|_| (0..n).map(|_| step(&mut seed, only)).collect())
                .collect();
            let boxed: Vec<Vec<Box<dyn dynamic::Filter>>> = sets
                .iter()
                .map(|set| {
                    set.iter()
                        .map(|&(kind, x)| -> Box<dyn dynamic::Filter> {
                            match kind {
                                0 => Box::new(dynamic::Plus(x)),
                                1 => Box::new(dynamic::Times(x)),
                                _ => Box::new(dynamic::AtMost(x)),
                            }
                        })
                        .collect()
                })
                .collect();
            let kinds: Vec<Vec<closed::Filter>> = sets
                .iter()
                .map(|set| {
                    set.iter()
                        .map(|&(kind, x)| match kind {
                            0 => closed::Filter::Plus(x),
                            1 => closed::Filter::Times(x),
                            _ => closed::Filter::AtMost(x),
                        })
                        .collect()
                })
                .collect();
            let g = match only {
                Some(0) => Some(same_kind(&sets, generic::Plus)),
                Some(_) => Some(same_kind(&sets, generic::AtMost)),
                None => None,
            };
            let d = measure(|i| {
                black_box(dynamic::run(black_box(&boxed[i]), black_box(5_000)));
            });
            let e = measure(|i| {
                black_box(closed::run(black_box(&kinds[i]), black_box(5_000)));
            });
            let g = g.map_or("null".to_string(), |g| format!("{g:.1}"));
            println!("{layout:<7} n={n:>6}  generic {g:>9}  dynamic {d:>10.1}  closed {e:>10.1}");
            rows.push(format!(
                "    {{\"n\": {n}, \"generic\": {g}, \"dynamic\": {d:.1}, \"closed\": {e:.1}}}"
            ));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
