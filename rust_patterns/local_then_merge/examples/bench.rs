//! Najprodavaniji od n prodaja, na četiri niti. `malo` ima osam različitih
//! imena, `razlicito` n različitih. Kolona `one` je ista mapa u jednoj niti,
//! bez pravljenja niti. Odeljak `posao` pre svakog brojanja radi još nešto,
//! van brave. `winners` ume da pogreši; meren je samo poređenja radi.
//! `cargo run --release -p pat_local_then_merge --example bench`

use pat_local_then_merge::{local, shared, winners};
use std::cmp::Reverse;
use std::collections::HashMap;
use std::hint::black_box;
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
const PARTS: usize = 4;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(10);

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut()) -> f64 {
    let mut calls = 1u32;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..calls {
            call();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            calls *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(calls));
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Jedan red za `bench.json`.
fn row(layout: &str, n: usize, values: &[(&str, f64)]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, ns) in values {
        println!("{layout:<10} n={n:>8}  {name:<13} {ns:>14.1} ns");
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

/// Ista mapa, bez niti.
fn one<'a>(sales: &[&'a str]) -> Option<(&'a str, u32)> {
    let mut counts = HashMap::new();
    for name in sales {
        *counts.entry(*name).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .max_by_key(|&(name, n)| (n, Reverse(name)))
}

/// Posao po prodaji koji ne dira ništa zajedničko.
fn work(rounds: u32) {
    let mut x = 1u64;
    for _ in 0..rounds {
        x = black_box(x.wrapping_mul(6_364_136_223_846_793_005) + 1);
    }
    black_box(x);
}

/// Obe varijante sa poslom pre brojanja. Brava se drži isto kao u `shared`.
fn shared_with_work<'a>(sales: &[&'a str], rounds: u32) -> HashMap<&'a str, u32> {
    let counts = Mutex::new(HashMap::new());
    thread::scope(|scope| {
        for part in sales.chunks(sales.len().div_ceil(PARTS)) {
            let counts = &counts;
            scope.spawn(move || {
                for name in part {
                    work(rounds);
                    *counts.lock().unwrap().entry(*name).or_insert(0) += 1;
                }
            });
        }
    });
    counts.into_inner().unwrap()
}

fn local_with_work<'a>(sales: &[&'a str], rounds: u32) -> HashMap<&'a str, u32> {
    thread::scope(|scope| {
        let mut handles = Vec::new();
        for part in sales.chunks(sales.len().div_ceil(PARTS)) {
            handles.push(scope.spawn(move || {
                let mut mine = HashMap::new();
                for name in part {
                    work(rounds);
                    *mine.entry(*name).or_insert(0) += 1;
                }
                mine
            }));
        }
        let mut all = HashMap::new();
        for handle in handles {
            for (name, n) in handle.join().unwrap() {
                *all.entry(name).or_insert(0) += n;
            }
        }
        all
    })
}

fn main() {
    let names: Vec<String> = (0..1_000_000).map(|i| format!("proizvod-{i}")).collect();
    let mut sections = Vec::new();
    for (layout, few) in [("malo", true), ("razlicito", false)] {
        let mut rows = Vec::new();
        for n in [100, 1_000, 10_000, 100_000, 1_000_000] {
            let mut seed = 1_u32;
            let sales: Vec<&str> = (0..n)
                .map(|i| {
                    seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                    let at = if few { (seed >> 16) as usize % 8 } else { i };
                    names[at].as_str()
                })
                .collect();
            let sales = sales.as_slice();
            type Way = for<'a> fn(&[&'a str], usize) -> Option<(&'a str, u32)>;
            let ways: [(&str, Way); 4] = [
                ("shared", shared::best),
                ("winners", winners::best),
                ("local", local::best),
                ("one", |sales, _| one(sales)),
            ];
            let values = ways.map(|(name, way)| {
                let call = || {
                    black_box(way(black_box(sales), PARTS));
                };
                (name, measure(call))
            });
            rows.push(row(layout, n, &values));
        }
        sections.push((layout, rows));
    }
    // Koliko traje sam posao, pa obe varijante sa njim.
    let sales: Vec<&str> = (0..10_000).map(|i| names[i % 8].as_str()).collect();
    let mut rows = Vec::new();
    for rounds in [100, 1_000, 10_000] {
        let values = [
            ("work", measure(|| work(black_box(rounds)))),
            (
                "shared",
                measure(|| {
                    black_box(shared_with_work(&sales, rounds));
                }),
            ),
            (
                "local",
                measure(|| {
                    black_box(local_with_work(&sales, rounds));
                }),
            ),
        ];
        rows.push(row("posao", rounds as usize, &values));
    }
    sections.push(("posao", rows));
    save(&sections);
}
