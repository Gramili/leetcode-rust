//! Meri tri rešenja i upisuje `bench.json`.
//! `cargo run --release -p algo_reservoir_sampling --example bench`
//!
//! Generator se ne vraća na početak između poziva, pa je svako uzorkovanje
//! drugačije i procesor ne može da nauči koji element ulazi.

use algo_reservoir_sampling::{NAMES, run, split_mix};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, pa se
/// broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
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
        if spent.as_millis() >= 100 && samples.len() >= 5 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Skup generator: ceo ChaCha20 blok za svaki broj, bez čuvanja ostatka.
/// Stoji umesto generatora za lozinke i ključeve, ili poziva sistemu.
fn cha_cha(seed: u32) -> impl FnMut() -> u64 {
    let mut counter = 0u64;
    move || {
        counter += 1;
        let mut start = [seed; 16];
        start[..4].copy_from_slice(&[0x6170_7865, 0x3320_646E, 0x7962_2D32, 0x6B20_6574]);
        start[12] = counter as u32;
        start[13] = (counter >> 32) as u32;
        let mut s = start;
        let mut quarter = |a: usize, b: usize, c: usize, d: usize| {
            for (x, y, z, turn) in [(a, b, d, 16), (c, d, b, 12), (a, b, d, 8), (c, d, b, 7)] {
                s[x] = s[x].wrapping_add(s[y]);
                s[z] = (s[z] ^ s[x]).rotate_left(turn);
            }
        };
        for _ in 0..10 {
            for i in 0..4 {
                quarter(i, 4 + i, 8 + i, 12 + i);
            }
            for i in 0..4 {
                quarter(i, 4 + (i + 1) % 4, 8 + (i + 2) % 4, 12 + (i + 3) % 4);
            }
        }
        let word = |i: usize| u64::from(s[i].wrapping_add(start[i]));
        word(0) << 32 | word(1)
    }
}

fn main() {
    let numbers: Vec<u64> = (0..1_000_000).collect();
    let log: String = (0..1_000_000)
        .map(|i| format!("2026-12-20 INFO zahtev {i} obrađen za {} ms\n", i % 97))
        .collect();
    // Dokle u tekstu ide prvih n redova.
    let ends: Vec<usize> = log.match_indices('\n').map(|(i, _)| i + 1).collect();

    let mut sections = Vec::new();
    for layout in ["malo_k", "desetina", "pola", "skup", "redovi"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for name in NAMES {
                let k = match layout {
                    "desetina" => n / 10,
                    "pola" => n / 2,
                    _ => 10,
                };
                let (mut cheap, mut costly) = (split_mix(42), cha_cha(42));
                let ns = measure(|| match layout {
                    "redovi" => {
                        let text = black_box(&log[..ends[n - 1]]);
                        black_box(run(name, text.lines(), k, &mut cheap));
                    }
                    "skup" => {
                        let stream = black_box(&numbers[..n]).iter().copied();
                        black_box(run(name, stream, k, &mut costly));
                    }
                    _ => {
                        let stream = black_box(&numbers[..n]).iter().copied();
                        black_box(run(name, stream, k, &mut cheap));
                    }
                });
                println!("{layout:<9} n={n:>7}  {name:<12} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
