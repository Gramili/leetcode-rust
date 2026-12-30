//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0406_queue_reconstruction_by_height --example bench`
//!
//! n je broj ljudi (zadatak dozvoljava do 2.000; veće je tu da se vidi gde
//! se redosled menja). Spisak je uvek ispreturan, a u redu su visine:
//! - `random`: nasumične, do 10^6;
//! - `rising`: od najnižeg ka najvišem, pa je svako k nula;
//! - `falling`: od najvišeg ka najnižem, pa je k mesto u redu;
//! - `equal`: samo deset različitih visina.
//!
//! `insert_people` nije na stranici: umeću se sami parovi, po 24 bajta.

use leetcode_0406_queue_reconstruction_by_height::{SOLUTIONS, Solution};
use std::cmp::Reverse;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [5, 20, 100, 500, 2_000, 20_000, 100_000];

fn insert_people(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    people.sort_unstable_by_key(|p| (Reverse(p[0]), p[1]));
    let mut queue = Vec::with_capacity(people.len());
    for person in people {
        queue.insert(person[1] as usize, person);
    }
    queue
}

/// Parovi [h, k] za red sa ovim visinama: broji se od napred, stablom po
/// visini, da priprema i za 100.000 ljudi bude kratka.
fn describe(heights: &[i32]) -> Vec<Vec<i32>> {
    let mut sorted = heights.to_vec();
    sorted.sort_unstable();
    let mut tree = vec![0; heights.len() + 1];
    let pairs = heights.iter().enumerate().map(|(seen, &h)| {
        let lower = sorted.partition_point(|x| *x < h);
        let (mut i, mut shorter) = (lower, 0);
        while i > 0 {
            shorter += tree[i];
            i &= i - 1;
        }
        i = lower + 1;
        while i < tree.len() {
            tree[i] += 1;
            i += i & i.wrapping_neg();
        }
        vec![h, seen as i32 - shorter]
    });
    pairs.collect()
}

fn make(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Vec<i32>> {
    let top = if layout == "equal" { 10 } else { 1_000_001 };
    let mut heights: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
    match layout {
        "rising" => heights.sort_unstable(),
        "falling" => heights.sort_unstable_by_key(|h| Reverse(*h)),
        _ => {}
    }
    if layout == "rising" {
        // strogo raste, da k zaista bude nula
        heights = (0..n as i32).collect();
    }
    let mut people = describe(&heights);
    for i in (1..n).rev() {
        people.swap(i, below(i + 1));
    }
    people
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv u grupi ima drugi ulaz.
fn measure(solve: Solution, inputs: &[Vec<Vec<i32>>]) -> f64 {
    // najveći ulazi: manje merenja, da sve stane u oko minut
    let rounds = if inputs[0].len() > 2_000 { 5 } else { 15 };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(4) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for people in batch {
                    black_box(solve(black_box(people)));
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

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut sections = Vec::new();
    for layout in ["random", "rising", "falling", "equal"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (20_000 / n).clamp(1, 500);
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("insert_people", insert_people as Solution)])
            {
                // Kvadratno: predugo za najveće nizove.
                let slow = match name {
                    "fill_slots" => n > 2_000,
                    "insert_people" => n > 20_000,
                    _ => false,
                };
                if slow {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>7}  {name:<14} {ns:>13.1} ns");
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
