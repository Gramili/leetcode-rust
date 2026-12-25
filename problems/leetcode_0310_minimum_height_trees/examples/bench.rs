//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0310_minimum_height_trees --example bench`
//!
//! n je broj čvorova, najviše 20.000. Brojevi čvorova i veze su izmešani.
//! Oblici:
//! - `tree`: svaki čvor je vezan za nasumičan raniji, visina oko log n;
//! - `chain`: jedan dugačak lanac, u svakom krugu samo dva lista;
//! - `star`: jedan čvor vezan sa svima ostalima;
//! - `ordered`: lanac čiji su čvorovi i veze redom, bez mešanja.
//!
//! `peel_lists` nije na stranici: isto skidanje u krugovima, ali sa
//! spiskom suseda za svaki čvor umesto XOR-a.

use leetcode_0310_minimum_height_trees::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 20_000];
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

fn peel_lists(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    if n == 1 {
        return vec![0];
    }
    let n = n as usize;
    let mut next = vec![Vec::new(); n];
    for edge in &edges {
        next[edge[0] as usize].push(edge[1]);
        next[edge[1] as usize].push(edge[0]);
    }
    let mut degree: Vec<usize> = next.iter().map(Vec::len).collect();
    let mut leaves: Vec<i32> = (0..n as i32).filter(|&v| degree[v as usize] == 1).collect();
    let mut left = n;
    while left > 2 {
        left -= leaves.len();
        let mut fresh = Vec::new();
        for &leaf in &leaves {
            degree[leaf as usize] = 0;
            for &to in &next[leaf as usize] {
                if degree[to as usize] > 0 {
                    degree[to as usize] -= 1;
                    if degree[to as usize] == 1 {
                        fresh.push(to);
                    }
                }
            }
        }
        leaves = fresh;
    }
    leaves
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let mut edges: Vec<(usize, usize)> = (1..n)
        .map(|v| match layout {
            "tree" => (random.below(v), v),
            "star" => (0, v),
            _ => (v - 1, v),
        })
        .collect();
    let mut names: Vec<usize> = (0..n).collect();
    if layout != "ordered" {
        random.shuffle(&mut names);
        random.shuffle(&mut edges);
    }
    let edge = |&(a, b): &(usize, usize)| vec![names[a] as i32, names[b] as i32];
    (n as i32, edges.iter().map(edge).collect())
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik veza, pa se
/// kopije prave van merenja, a njihovo oslobađanje je svima u merenju.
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
    for layout in ["tree", "chain", "star", "ordered"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 40_000 / n);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("peel_lists", peel_lists as Solver)])
            {
                // Kvadratno: 20.000 čvorova je 400 miliona poseta.
                if name == "every_root" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let few = if name == "every_root" {
                    4
                } else {
                    inputs.len()
                };
                let ns = measure(solve, &inputs[..few]);
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>12.1} ns");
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
