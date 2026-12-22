//! Tri načina nad istim nizom merenja, od 10 do 1.000.000 brojeva.
//! `cargo run --release -p pat_iterators --example bench`

use pat_iterators::{indices, stream, windows};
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
    let mut rows = Vec::new();
    for n in [10, 100, 1_000, 10_000, 100_000, 1_000_000] {
        // Nepravilan niz, da procesor ne nauči kad stiže nov rekord.
        let mut x = 12_345_u64;
        let v: Vec<i64> = (0..n)
            .map(|_| {
                x = x
                    .wrapping_mul(6_364_136_223_846_793_005)
                    .wrapping_add(1_442_695_040_888_963_407);
                (x >> 44) as i64
            })
            .collect();
        let a = measure(|| {
            black_box(indices::max_jump(black_box(&v)));
        });
        let b = measure(|| {
            black_box(windows::max_jump(black_box(&v)));
        });
        let c = measure(|| {
            black_box(stream::max_jump(black_box(&v).iter().copied()));
        });
        let values = [
            ("indices", Some(a)),
            ("windows", Some(b)),
            ("stream", Some(c)),
        ];
        rows.push(row("niz", n, &values));
    }
    save(&[("niz", rows)]);
}
