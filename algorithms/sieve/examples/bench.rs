//! Meri četiri rešenja za granice od 100 do milijarde, i sito po segmentima za
//! razne dužine segmenta. Upisuje `bench.json`.
//! `cargo run --release -p algo_sieve --example bench`
//!
//! Merenje uključuje i zauzimanje niza, jer je njegova dužina glavna razlika.

use algo_sieve::{SOLUTIONS, segmented};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    1_000_000_000,
];
/// Dužine segmenta u kilobajtima, za granicu od milijardu.
const BLOCKS: [usize; 7] = [1, 8, 32, 128, 1024, 8 * 1024, 64 * 1024];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
/// Krug duži od 100 ms meri se tri puta, a duži od sekunde samo jednom.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Preko ovih granica rešenje traje predugo ili traži previše memorije.
fn limit(name: &str) -> usize {
    match name {
        "trial_division" => 10_000_000,
        "full_table" => 100_000_000,
        _ => usize::MAX,
    }
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, count) in SOLUTIONS {
            if n > limit(name) {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(|| {
                black_box(count(black_box(n)));
            });
            println!("n={n:>10}  {name:<15} {ns:>15.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    let mut blocks = Vec::new();
    for kb in BLOCKS {
        let ns = measure(|| {
            black_box(segmented::count_in_blocks(
                black_box(1_000_000_000),
                kb * 1024,
            ));
        });
        println!("segment {kb:>6} KB {ns:>15.1} ns");
        blocks.push(format!("    {{\"n\": {kb}, \"segmented\": {ns:.1}}}"));
    }

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!(
        "{{\n  \"redom\": [\n{}\n  ],\n  \"segment\": [\n{}\n  ]\n}}\n",
        rows.join(",\n"),
        blocks.join(",\n")
    );
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
