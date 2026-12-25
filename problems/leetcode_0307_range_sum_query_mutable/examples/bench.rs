//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0307_range_sum_query_mutable --example bench`
//!
//! Broj je vreme po jednom pozivu, a mesta i granice su nasumični, pa je
//! traženi deo u proseku trećina niza. Pravljenje strukture se ne meri.
//! - `half`: naizmenično jedna izmena i jedan zbir;
//! - `reads`: jedna izmena na 99 zbirova;
//! - `writes`: jedan zbir na 99 izmena.

use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

// Rešenja se prevode zajedno sa merenjem, da se pozivi isto ugrade.
#[path = "../src/blocks.rs"]
mod blocks;
#[path = "../src/fenwick.rs"]
mod fenwick;
#[path = "../src/plain.rs"]
mod plain;
#[path = "../src/prefix.rs"]
mod prefix;
#[path = "../src/segment.rs"]
mod segment;

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 30_000, 100_000];
const LAYOUTS: [&str; 3] = ["half", "reads", "writes"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi pozive za ceo krug i
/// ne meri se. Broj spiskova se udvostručuje dok krug ne traje bar `ROUND`,
/// pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se samo tri puta.
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Da li je korak izmena: naizmenično, jedna na sto, ili sve osim jedne na sto.
fn is_update(layout: &str, step: usize) -> bool {
    match layout {
        "half" => step.is_multiple_of(2),
        "reads" => step.is_multiple_of(100),
        _ => !step.is_multiple_of(100),
    }
}

type Runner = fn(&str, usize) -> f64;

macro_rules! runner {
    ($module:ident) => {{
        fn run(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let nums = (0..n).map(|_| random.below(201) as i32 - 100).collect();
            let mut array = $module::NumArray::new(nums);
            // Izmena je (mesto, vrednost, true), a zbir (od, do, false).
            let script = || -> Vec<(i32, i32, bool)> {
                (0..1_000)
                    .map(|step| {
                        let (a, b) = (random.below(n) as i32, random.below(n) as i32);
                        if is_update(layout, step) {
                            (a, random.below(201) as i32 - 100, true)
                        } else {
                            (a.min(b), a.max(b), false)
                        }
                    })
                    .collect()
            };
            measure(script, |script| {
                for &(a, b, update) in script {
                    if update {
                        array.update(a, b);
                    } else {
                        black_box(array.sum_range(a, b));
                    }
                }
            }) / 1_000.0
        }
        (stringify!($module), run as Runner)
    }};
}

fn main() {
    let kinds = [
        runner!(plain),
        runner!(prefix),
        runner!(blocks),
        runner!(segment),
        runner!(fenwick),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                // Svako merenje kreće od čiste memorije.
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || run(layout, n));
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            println!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("upis bench.json");
}
