//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0399_evaluate_division --example bench`
//!
//! n je broj jednačina (zadatak dozvoljava do 20). Rasporedi:
//! - `groups`: slučajna stabla, pet grupa ili manje, pitanja koliko i
//!   jednačina;
//! - `chain`: jedan lanac, jednačine izmešane, pitanja koliko i jednačina;
//! - `asked`: jedna grupa, a pitanja 20 puta više nego jednačina;
//! - `few`: jedna grupa i samo jedno pitanje.
//!
//! Jedno od deset pitanja sadrži nepoznato ime. Spora rešenja se za veliko n
//! ne mere (`null`).

use leetcode_0399_evaluate_division::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [5, 20, 100, 200, 1_000, 10_000];
const ROUNDS: usize = 11;

type Input = (Vec<Vec<String>>, Vec<f64>, Vec<Vec<String>>);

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
    let groups = if layout == "groups" { 5.min(n / 2) } else { 1 };
    let count = n + groups;
    // Imena sa do pet znakova, izmešana, da redni broj ništa ne odaje.
    let mut names: Vec<String> = (0..count).map(|i| format!("v{i}")).collect();
    random.shuffle(&mut names);
    let hidden: Vec<f64> = (0..count)
        .map(|_| 1.0 + random.below(1_000) as f64 / 100.0)
        .collect();
    let mut equations: Vec<(usize, usize)> = (groups..count)
        .map(|v| match layout {
            "chain" => (v - 1, v),
            // Roditelj iz iste grupe: isti ostatak pri deljenju sa groups.
            _ => (v, random.below(v / groups) * groups + v % groups),
        })
        .collect();
    random.shuffle(&mut equations);
    for pair in &mut equations {
        if random.below(2) == 0 {
            *pair = (pair.1, pair.0);
        }
    }
    let asked = match layout {
        "asked" => 20 * n,
        "few" => 1,
        _ => n,
    };
    let queries = (0..asked)
        .map(|_| {
            let (a, b) = (random.below(count), random.below(count));
            let second = match random.below(10) {
                0 => "none".to_string(),
                _ => names[b].clone(),
            };
            vec![names[a].clone(), second]
        })
        .collect();
    let values = equations.iter().map(|&(a, b)| hidden[a] / hidden[b]);
    let values = values.collect();
    let named = |&(a, b): &(usize, usize)| vec![names[a].clone(), names[b].clone()];
    (equations.iter().map(named).collect(), values, queries)
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik ulaza, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (equations, values, queries) in batch {
                    black_box(solve(black_box(equations), values, queries));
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
    for layout in ["groups", "chain", "asked", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiji ulaz, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 64.min(1 + 2_000 / n);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let slow = match name {
                    "all_pairs" => n > 200,
                    "walk" => layout != "few" && n > if layout == "asked" { 200 } else { 1_000 },
                    _ => false,
                };
                if slow {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>12.1} ns");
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
