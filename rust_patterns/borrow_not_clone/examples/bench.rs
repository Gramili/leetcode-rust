//! Dva poziva nad istim spiskom, `longest` i `starting`, kao u `report`:
//! sa po jednom kopijom spiska i sa pozajmicom. Bez sastavljanja teksta.
//! `cargo run --release -p pat_borrow_not_clone --example bench`

use pat_borrow_not_clone::{by_borrow, by_clone};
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
    for n in [10, 100, 1_000, 10_000] {
        let names: Vec<String> = (0..n)
            .map(|i| {
                format!(
                    "{}{}",
                    "ABCDEFGH".chars().nth(i % 8).unwrap(),
                    "a".repeat(4 + i % 9)
                )
            })
            .collect();
        let clone = measure(|| {
            let names = black_box(&names);
            black_box(by_clone::longest(names.clone()));
            black_box(by_clone::starting(names.clone(), 'A'));
        });
        let borrow = measure(|| {
            let names = black_box(&names);
            black_box(by_borrow::longest(names));
            black_box(by_borrow::starting(names, 'A'));
        });
        let values = [("by_clone", Some(clone)), ("by_borrow", Some(borrow))];
        rows.push(row("imena", n, &values));
    }
    save(&[("imena", rows)]);
}
