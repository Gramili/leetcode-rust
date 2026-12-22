//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0210_course_schedule_2 --example bench`
//!
//! n je broj predmeta, najviše 2.000. Brojevi predmeta su izmešani, i parovi
//! takođe, da redosled u ulazu ništa ne odaje. Oblici:
//! - `sparse`: nasumičan graf bez kruga, 2,5 para po predmetu;
//! - `dense`: svi mogući parovi dok ih je do 100.000, inače 100.000 nasumičnih;
//! - `chain`: lanac, svaki čeka tačno jednog;
//! - `cycle`: kao `sparse`, a jedna strelica nazad zatvara krug.

use leetcode_0210_course_schedule_2::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 2_000];
const ROUNDS: usize = 15;

type Input = (i32, Vec<Vec<i32>>);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            items.swap(i, self.below(i + 1));
        }
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    // Prvo parovi (kasniji, raniji) po pravom redosledu, pa mešanje imena.
    let all = n * (n - 1) / 2;
    let mut pairs: Vec<(usize, usize)> = match layout {
        "chain" => (1..n).map(|c| (c, c - 1)).collect(),
        "dense" if all <= 100_000 => (0..n).flat_map(|a| (0..a).map(move |b| (a, b))).collect(),
        _ => {
            let count = if layout == "dense" {
                100_000
            } else {
                n * 5 / 2
            };
            let mut seen = HashSet::new();
            let mut pairs = Vec::new();
            while pairs.len() < count.min(all) {
                let (a, b) = (random.below(n), random.below(n));
                if a > b && seen.insert((a, b)) {
                    pairs.push((a, b));
                }
            }
            pairs
        }
    };
    if layout == "cycle" {
        // Tri predmeta usred grafa, svaki čeka prethodnog, a prvi čeka
        // poslednjeg.
        let mid = n / 2;
        pairs.retain(|p| ![(mid, mid - 1), (mid + 1, mid)].contains(p));
        pairs.extend([(mid, mid - 1), (mid + 1, mid), (mid - 1, mid + 1)]);
    }
    let mut names: Vec<usize> = (0..n).collect();
    random.shuffle(&mut names);
    random.shuffle(&mut pairs);
    let pair = |&(a, b): &(usize, usize)| vec![names[a] as i32, names[b] as i32];
    (n as i32, pairs.iter().map(pair).collect())
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik parova, pa
/// se kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (n, pairs) in batch {
                    black_box(solve(n, black_box(pairs)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["sparse", "dense", "chain", "cycle"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiji graf, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = if layout == "dense" {
                4
            } else {
                256.min(1 + 20_000 / n)
            };
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>5}  {name:<13} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
