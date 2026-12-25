//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0323_number_of_connected_components --example bench`
//!
//! n je broj čvorova, najviše 2.000. Brojevi čvorova i veze su izmešani, da
//! redosled u ulazu ništa ne odaje. Oblici:
//! - `few`: slučajne veze, upola manje nego čvorova, pa delova ima mnogo;
//! - `many`: slučajne veze, 2,5 po čvoru: jedan veliki deo i malo sitnih;
//! - `chain`: jedan dugačak lanac;
//! - `most`: 5.000 veza, ili sve koje postoje kad ih je manje, pa je do
//!   1.000 čvorova sve povezano pre kraja spiska.
//!
//! `flat_walk` nije na stranici: obilazak kome su svi susedi u jednom nizu.

use leetcode_0323_number_of_connected_components::{SOLUTIONS, Solver};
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

fn flat_walk(n: i32, edges: Vec<Vec<i32>>) -> i32 {
    let n = n as usize;
    let mut start = vec![0_u32; n + 1];
    for edge in &edges {
        start[edge[0] as usize] += 1;
        start[edge[1] as usize] += 1;
    }
    let mut end = 0;
    for slot in start.iter_mut() {
        end += *slot;
        *slot = end;
    }
    let mut next = vec![0_u32; 2 * edges.len()];
    for edge in &edges {
        for (a, b) in [(edge[0], edge[1]), (edge[1], edge[0])] {
            let slot = &mut start[a as usize];
            *slot -= 1;
            next[*slot as usize] = b as u32;
        }
    }
    let mut seen = vec![false; n];
    let mut stack = Vec::with_capacity(n);
    let mut groups = 0;
    for first in 0..n {
        if seen[first] {
            continue;
        }
        groups += 1;
        seen[first] = true;
        stack.push(first);
        while let Some(here) = stack.pop() {
            for &to in &next[start[here] as usize..start[here + 1] as usize] {
                if !seen[to as usize] {
                    seen[to as usize] = true;
                    stack.push(to as usize);
                }
            }
        }
    }
    groups
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let mut edges: Vec<(usize, usize)> = if layout == "chain" {
        (1..n).map(|v| (v - 1, v)).collect()
    } else {
        let count = match layout {
            "few" => n / 2,
            "many" => n * 5 / 2,
            _ => 5_000.min(n * (n - 1) / 2),
        };
        let mut used = HashSet::new();
        while used.len() < count {
            let (a, b) = (random.below(n), random.below(n));
            if a < b {
                used.insert((a, b));
            }
        }
        let mut edges: Vec<_> = used.into_iter().collect();
        edges.sort_unstable();
        edges
    };
    let mut names: Vec<usize> = (0..n).collect();
    random.shuffle(&mut names);
    random.shuffle(&mut edges);
    let edge = |&(a, b): &(usize, usize)| {
        let (a, b) = if random.below(2) == 0 { (a, b) } else { (b, a) };
        vec![names[a] as i32, names[b] as i32]
    };
    (n as i32, edges.iter().map(edge).collect())
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik veza, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (n, edges) in batch {
                    black_box(solve(n, black_box(edges)));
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
    for layout in ["few", "many", "chain", "most"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiji graf, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 40_000 / n);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("flat_walk", flat_walk as Solver)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>5}  {name:<11} {ns:>10.1} ns");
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
