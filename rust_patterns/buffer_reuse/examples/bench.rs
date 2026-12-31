//! Brojanje redova koji počinju sa ERR, kroz `BufReader` nad tekstom u
//! memoriji (bez diska). Kratki redovi imaju 16 bajtova, dugi 200.
//! `no_clear` broji pogrešno; meren je samo da se vidi da nije ni brži.
//! `cargo run --release -p pat_buffer_reuse --example bench`

use pat_buffer_reuse::{by_lines, no_clear, reused, whole};
use std::hint::black_box;
use std::io::BufReader;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut calls = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    call();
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

/// Jedan red za `bench.json`.
fn row(layout: &str, n: usize, values: &[(&str, f64)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, ns) in values {
        println!("{layout:<8} n={n:>7}  {name:<13} {ns:>14.1} ns");
        fields.push(format!("\"{name}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

/// Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
fn save(sections: &[(&str, Vec<String>)]) {
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let body: Vec<String> = sections
        .iter()
        .map(|(name, rows)| format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")))
        .collect();
    let text = format!("{{\n{}\n}}\n", body.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}

/// Tekst od n redova iste dužine; svaki deseti, otprilike, je ERR.
fn log(n: usize, width: usize) -> String {
    let mut text = String::with_capacity(n * width);
    let mut seed = 1_u32;
    for _ in 0..n {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let start = if (seed >> 16).is_multiple_of(10) {
            "ERR"
        } else {
            "OK "
        };
        text.push_str(start);
        text.extend(std::iter::repeat_n('x', width - 4));
        text.push('\n');
    }
    text
}

fn main() {
    let mut sections = Vec::new();
    for (layout, width) in [("kratki", 16), ("dugi", 200)] {
        let mut rows = Vec::new();
        for n in [10, 100, 1_000, 10_000, 100_000] {
            let text = log(n, width);
            let source = || BufReader::new(black_box(text.as_bytes()));
            let values = [
                (
                    "by_lines",
                    measure(|| {
                        black_box(by_lines::errors(source()).unwrap());
                    }),
                ),
                (
                    "no_clear",
                    measure(|| {
                        black_box(no_clear::errors(source()).unwrap());
                    }),
                ),
                (
                    "reused",
                    measure(|| {
                        black_box(reused::errors(source()).unwrap());
                    }),
                ),
                (
                    "whole",
                    measure(|| {
                        black_box(whole::errors(source()).unwrap());
                    }),
                ),
            ];
            rows.push(row(layout, n, &values));
        }
        sections.push((layout, rows));
    }
    save(&sections);
}
