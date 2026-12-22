//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0220_contains_duplicate_3 --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Vrednosti su raspoređene
//! po celom dozvoljenom opsegu, izmešanim redom, a `value_diff` je za jedan
//! manji od najmanjeg razmaka među njima. Tako nijedan par nije dovoljno
//! blizu, a gotovo svaka kanta ima suseda. Tri rasporeda:
//! - `wide`: `index_diff` je pola dužine niza;
//! - `narrow`: `index_diff` je 10;
//! - `start`: prva dva broja su jednaka, a `index_diff` je pola dužine niza.

use leetcode_0220_contains_duplicate_3::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// n vrednosti od −10⁹ naviše, izmešanim redom, i najveće t za koje nijedne
/// dve nisu dovoljno blizu. Susedne po veličini su od t + 2 do 3t + 2 udaljene.
fn spread(n: usize, next: &mut impl FnMut() -> u64) -> Vec<i32> {
    let gap = 2 * (value_diff(n) as u64 + 1);
    let mut nums: Vec<i32> = (0..n as u64)
        .map(|i| (i * gap + next() % (gap / 2)) as i32 - 1_000_000_000)
        .collect();
    for i in (1..n).rev() {
        nums.swap(i, next() as usize % (i + 1));
    }
    nums
}

/// Pola razmaka, manje jedan.
fn value_diff(n: usize) -> i32 {
    1_000_000_000 / n as i32 - 1
}

/// Medijana po pozivu, u nanosekundama. Ulazi se prave pre merenja i ima ih
/// više, da procesor ne nauči jedan napamet. Kopija ulaza i njeno
/// oslobađanje nisu u izmerenom vremenu.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 20
    };
    let k = if layout == "narrow" { 10 } else { n as i32 / 2 };
    let t = value_diff(n);
    let batch = (200_000 / n).clamp(4, 1_000);
    let inputs: Vec<Vec<i32>> = (0..batch)
        .map(|_| {
            let mut nums = spread(n, &mut next);
            if layout == "start" {
                nums[1] = nums[0];
            }
            nums
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let copies = inputs.clone();
                let start = Instant::now();
                for nums in copies {
                    black_box(solve(black_box(nums), black_box(k), black_box(t)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["wide", "narrow", "start"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Za 100.000 brojeva i k = 50.000 to su skoro 4 milijarde
                // poređenja.
                if name == "brute_force" && n > 10_000 && layout == "wide" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<15} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
