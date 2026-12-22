//! Sklapanje reda od n reči, kratkih (8 bajtova) i dugih (64 bajta).
//! `join` iz biblioteke je dodatna kolona; on ne stavlja poslednji zarez.
//! `cargo run --release -p pat_string_capacity --example bench`

use pat_string_capacity::{with_format, with_push, with_reserve};
use std::hint::black_box;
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

/// Jedan red za `bench.json`; `None` je mera koja bi trajala predugo.
fn row(layout: &str, n: usize, values: &[(&str, Option<f64>)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, ns) in values {
        match ns {
            Some(ns) => {
                println!("{layout:<8} n={n:>7}  {name:<13} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            None => fields.push(format!("\"{name}\": null")),
        }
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

fn main() {
    let mut sections = Vec::new();
    for (layout, width) in [("kratke", 8), ("duge", 64)] {
        let mut rows = Vec::new();
        for n in [10, 100, 1_000, 10_000, 100_000] {
            let owned: Vec<String> = (0..n).map(|i| format!("{i:0width$}")).collect();
            let words: Vec<&str> = owned.iter().map(String::as_str).collect();
            // Nov tekst u svakom krugu raste sa kvadratom, pa staje ranije.
            let format = (n <= 10_000).then(|| {
                measure(|| {
                    black_box(with_format::line(black_box(&words)));
                })
            });
            let push = measure(|| {
                black_box(with_push::line(black_box(&words)));
            });
            let reserve = measure(|| {
                black_box(with_reserve::line(black_box(&words)));
            });
            let join = measure(|| {
                black_box(black_box(&words).join(","));
            });
            let values = [
                ("with_format", format),
                ("with_push", Some(push)),
                ("with_reserve", Some(reserve)),
                ("join", Some(join)),
            ];
            rows.push(row(layout, n, &values));
        }
        sections.push((layout, rows));
    }
    save(&sections);
}
