//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0417_pacific_atlantic_water_flow --example bench`
//!
//! n je strana kvadratne tabele, najviše 200, dakle do 40.000 polja:
//! - `random`: visine iz celog opsega, skoro sve različite;
//! - `steps`: visine od 0 do 9, sa mnogo malih zaravni;
//! - `flat`: sve jednako, pa su sva polja odgovor;
//! - `winding`: hodnik koji vijuga, sa jednim izlazom;
//! - `bowl`: udubljenje iz kog voda ne može nikud.
//!
//! Dva dodatna reda nisu na stranici kao rešenja: `queue` je izabrano
//! rešenje sa redom umesto steka, a `recursive` sa rekurzijom.

use leetcode_0417_pacific_atlantic_water_flow::{SOLUTIONS, Solver, bowl, winding};
use leetcode_types::bench::in_fresh_process;
use std::collections::VecDeque;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 10, 30, 100, 200];
const ROUNDS: usize = 11;

/// Okvir, obale i skupljanje odgovora kao u izabranom; `climb` je drugačiji.
fn framed(
    heights: Vec<Vec<i32>>,
    climb: fn(&[i32], &mut [u8], usize, Vec<u32>, u8),
) -> Vec<Vec<i32>> {
    let (rows, cols) = (heights.len(), heights[0].len());
    let width = cols + 1;
    let mut height = vec![-1; (rows + 2) * width + 1];
    for (r, row) in heights.iter().enumerate() {
        let start = (r + 1) * width + 1;
        height[start..start + cols].copy_from_slice(row);
    }
    let mut reach = vec![0; height.len()];
    let place = |r: usize, c: usize| ((r + 1) * width + c + 1) as u32;
    let top = (0..cols).map(|c| place(0, c));
    let left = (1..rows).map(|r| place(r, 0));
    climb(&height, &mut reach, width, top.chain(left).collect(), 1);
    let bottom = (0..cols).map(|c| place(rows - 1, c));
    let right = (0..rows - 1).map(|r| place(r, cols - 1));
    climb(&height, &mut reach, width, bottom.chain(right).collect(), 2);
    let mut answer = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if reach[place(r, c) as usize] == 3 {
                answer.push(vec![r as i32, c as i32]);
            }
        }
    }
    answer
}

fn queue(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    framed(heights, |height, reach, width, coast, sea| {
        let mut queue = VecDeque::from(coast);
        for &at in &queue {
            reach[at as usize] |= sea;
        }
        while let Some(at) = queue.pop_front() {
            let at = at as usize;
            for next in [at - width, at + width, at - 1, at + 1] {
                if height[next] >= height[at] && reach[next] & sea == 0 {
                    reach[next] |= sea;
                    queue.push_back(next as u32);
                }
            }
        }
    })
}

fn recursive(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    fn go(height: &[i32], reach: &mut [u8], width: usize, at: usize, sea: u8) {
        reach[at] |= sea;
        for next in [at - width, at + width, at - 1, at + 1] {
            if height[next] >= height[at] && reach[next] & sea == 0 {
                go(height, reach, width, next, sea);
            }
        }
    }
    framed(heights, |height, reach, width, coast, sea| {
        for at in coast {
            if reach[at as usize] & sea == 0 {
                go(height, reach, width, at as usize, sea);
            }
        }
    })
}

fn make(layout: &str, n: usize, below: &mut impl FnMut(u64) -> u64) -> Vec<Vec<i32>> {
    match layout {
        "flat" => vec![vec![7; n]; n],
        "winding" => winding(n),
        "bowl" => bowl(n),
        _ => {
            let top = if layout == "steps" { 10 } else { 100_001 };
            let mut row = || (0..n).map(|_| below(top) as i32).collect();
            (0..n).map(|_| row()).collect()
        }
    }
}

/// Isti ulazi za svako rešenje: niz nasumičnih brojeva kreće od veličine.
fn inputs(layout: &str, n: usize, count: usize) -> Vec<Vec<Vec<i32>>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 + n as u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    (0..count).map(|_| make(layout, n, &mut below)).collect()
}

/// Medijana po pozivu, u nanosekundama. Pre svakog kruga se zatraži i
/// oslobodi 100 KB, da se sitni komadi prethodnih odgovora spoje.
fn measure(solve: Solver, inputs: &[Vec<Vec<i32>>], rounds: usize) -> f64 {
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                drop(black_box(vec![1_u8; 100_000]));
                let batch = inputs.to_vec();
                let start = Instant::now();
                for heights in batch {
                    black_box(solve(black_box(heights)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn run() {
    let mut sections = Vec::new();
    for layout in ["random", "steps", "flat", "winding", "bowl"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = 256.min(1 + 40_000 / (n * n));
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("queue", queue as Solver), ("recursive", recursive)])
            {
                // Sa svakog polja se obilazi celo dno ili ceo hodnik.
                let slow = name == "from_each_cell" && ["winding", "bowl"].contains(&layout);
                if slow && n > 100 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let (few, rounds) = if slow && n == 100 {
                    (1, 3)
                } else {
                    (count, ROUNDS)
                };
                let ns = in_fresh_process(&format!("{layout}-{n}-{name}"), || {
                    measure(solve, &inputs(layout, n, few), rounds)
                });
                if ns.is_finite() {
                    println!("{layout:<7} n={n:>4}  {name:<14} {ns:>13.1} ns");
                }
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

/// Rekurzija na zaravni ide 40.000 poziva u dubinu, pa sve radi u niti sa
/// velikim stack-om.
fn main() {
    let thread = std::thread::Builder::new().stack_size(256 << 20);
    thread.spawn(run).unwrap().join().unwrap();
}
