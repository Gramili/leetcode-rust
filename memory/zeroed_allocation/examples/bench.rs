//! Koliko traje niz od n nula: kad blok tek stigne od sistema, i kad je
//! već korišćen. `cargo run --release -p mem_zeroed_allocation --example bench`
//!
//! Funkcije su prepisane, jer paket ima svoj alokator koji broji zahteve,
//! a ovde treba običan.

use std::hint::black_box;
use std::process::Command;
use std::time::{Duration, Instant};

const ROUNDS: usize = 11;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);
const PAGE: usize = 4096;
/// Od ove veličine se meri i blok koji svaki put stigne od sistema. Manji
/// stane u prostor koji alokator drži od početka.
const FROM_SYSTEM: usize = 1_000_000;

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut() -> Vec<u8>) -> f64 {
    // Prvi pozivi se ne računaju: alokator tek bira odakle daje blok.
    for _ in 0..3 {
        black_box(call());
    }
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

// Baš to što clippy ovde prijavljuje je ono što se meri.
#[allow(clippy::slow_vector_initialization)]
fn by_hand(n: usize) -> Vec<u8> {
    let mut v = Vec::with_capacity(n);
    v.resize(n, 0);
    v
}

fn by_macro(n: usize) -> Vec<u8> {
    vec![0; n]
}

/// Po jedan bajt na svaku stranicu.
fn touch(mut v: Vec<u8>) -> Vec<u8> {
    for page in black_box(&mut v).chunks_mut(PAGE) {
        page[0] = 1;
    }
    v
}

/// Svaki bajt.
fn fill(mut v: Vec<u8>) -> Vec<u8> {
    black_box(&mut v).fill(1);
    v
}

/// Jedno merenje u novom procesu, da raniji blokovi ne utiču na njega.
/// `fresh`: svaki blok se traži od sistema i odmah mu se vraća.
fn child(name: &str, n: usize, fresh: bool) -> f64 {
    let mut command = Command::new(std::env::current_exe().expect("program"));
    command.args([name, &n.to_string()]);
    if fresh {
        // Zadat broj isključuje pomeranje granice koje glibc radi sam.
        command.env("MALLOC_MMAP_THRESHOLD_", "65536");
    }
    let out = command.output().expect("novi proces");
    String::from_utf8_lossy(&out.stdout)
        .trim()
        .parse()
        .expect("broj")
}

fn one(name: &str, n: usize) -> f64 {
    let n = black_box(n);
    match name {
        "by_hand" => measure(|| by_hand(n)),
        "by_macro" => measure(|| by_macro(n)),
        "touched" => measure(|| touch(by_macro(n))),
        "hand_full" => measure(|| fill(by_hand(n))),
        _ => measure(|| fill(by_macro(n))),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if let [name, n] = &args[..] {
        println!("{}", one(name, n.parse().expect("broj")));
        return;
    }
    // Ime kolone, posao, i da li blok svaki put stiže od sistema.
    let columns = [
        ("by_hand", "by_hand", true),
        ("by_macro", "by_macro", true),
        ("reused", "by_macro", false),
        ("first_write", "touched", true),
        ("hand_reused", "by_hand", false),
        ("hand_full", "hand_full", true),
        ("macro_full", "macro_full", true),
    ];
    let mut rows = Vec::new();
    for n in [1_000, 10_000, 100_000, 1_000_000, 10_000_000, 30_000_000] {
        let mut fields = vec![format!("\"n\": {n}")];
        for (column, work, fresh) in columns {
            let ns = (!fresh || n >= FROM_SYSTEM).then(|| child(work, n, fresh));
            println!("n={n:>9}  {column:<12} {ns:?}");
            let ns = ns.map_or("null".to_string(), |ns| format!("{ns:.1}"));
            fields.push(format!("\"{column}\": {ns}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"nule\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
