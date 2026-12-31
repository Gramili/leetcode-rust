//! Jedan prolaz kroz n članova, od 8 KiB do 64 MiB podataka.
//! `whole` je dodatna kolona: isti račun kao `in_parts`, bez podele.
//! `cargo run --release -p mem_cache_levels --example bench`

use mem_cache_levels::{in_order, in_parts, links_only, random_ring};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut() -> usize) -> f64 {
    // Prvi prolaz se ne računa: tabela tada tek ulazi u keš.
    black_box(call());
    let mut calls = 1u32;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    black_box(call());
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(calls);
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Račun ima osam koraka, a upisuje se vreme jednog.
const STEPS: usize = 8;
/// 256 članova je 16 KiB, polovina najbližeg keša.
const PART: usize = 256;

fn process(n: usize, size: usize) -> f64 {
    let mut items = in_parts::build(n);
    let ns = measure(|| {
        in_parts::process(black_box(&mut items), size, STEPS);
        items.len()
    });
    ns / STEPS as f64
}

fn main() {
    let mut rows = Vec::new();
    let sizes = [
        128, 512, 1024, 4096, 16_384, 65_536, 131_072, 262_144, 1_048_576,
    ];
    for n in sizes {
        let mut values = Vec::new();
        // Po jedan niz u isto vreme, da se ne guraju iz keša.
        let ring = random_ring::build(n);
        let ns = measure(|| random_ring::walk(black_box(&ring), n));
        values.push(("random_ring", ns));
        drop(ring);
        let ring = in_order::build(n);
        let ns = measure(|| in_order::walk(black_box(&ring), n));
        values.push(("in_order", ns));
        drop(ring);
        let ring = links_only::build(n);
        let ns = measure(|| links_only::walk(black_box(&ring), n));
        values.push(("links_only", ns));
        drop(ring);
        values.push(("in_parts", process(n, PART)));
        values.push(("whole", process(n, n)));

        let mut fields = vec![format!("\"n\": {n}")];
        for (name, ns) in values {
            println!("n={n:>8}  {name:<12} {:>7.2} ns po članu", ns / n as f64);
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"krug\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
