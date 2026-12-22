//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0277_find_the_celebrity --example bench`
//!
//! n je broj osoba (zadatak dozvoljava do 100; veće je radi oblika krive).
//! Pored vremena se upisuje i prosečan broj poziva `knows`, kao `calls_...`.
//! - `chain`: svako zna sve posle sebe, slavna je poslednja. Tako gruba
//!   sila svakog odbaci tek kod prve osobe posle njega;
//! - `random`: ko koga zna je bacanje novčića, slavna osoba je bilo gde;
//! - `costly`: kao `chain`, ali svako pitanje traje oko 300 ns, kao
//!   kad se odgovor ne čita iz niza nego negde računa.

use leetcode_0277_find_the_celebrity::{Party, Runner, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;
/// Praznih koraka po pitanju u rasporedu `costly`.
const WORK: u32 = 100;

fn parties(layout: &str, n: usize) -> Vec<Party> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    if layout != "random" {
        let mut party = Party::new(n, |a, b| a < b);
        party.work = if layout == "costly" { WORK } else { 0 };
        return vec![party];
    }
    (0..(100_000 / (n * n)).clamp(8, 512))
        .map(|_| {
            let famous = below(n);
            Party::new(n, |a, b| b == famous || (a != famous && below(2) == 0))
        })
        .collect()
}

/// Medijana vremena po zabavi, u nanosekundama, i prosečan broj poziva.
fn measure(solve: Runner, list: &[Party]) -> (f64, f64) {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut runs) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let start = Instant::now();
                for _ in 0..(20_000 / (list.len() * list[0].len())).max(1) {
                    for party in list {
                        black_box(solve(black_box(party)));
                    }
                    runs += list.len();
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / runs as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    let calls: usize = list
        .iter()
        .map(|party| {
            party.take_calls();
            solve(party);
            party.take_calls()
        })
        .sum();
    (samples[ROUNDS / 2], calls as f64 / list.len() as f64)
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["chain", "random", "costly"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Milion skupih pitanja po pozivu ne donosi ništa novo.
            if layout == "costly" && n > 300 {
                continue;
            }
            let list = parties(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let (ns, calls) = measure(solve, &list);
                println!("{layout:<6} n={n:>5}  {name:<21} {ns:>12.1} ns {calls:>10.1} poziva");
                fields.push(format!("\"{name}\": {ns:.1}, \"calls_{name}\": {calls:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
