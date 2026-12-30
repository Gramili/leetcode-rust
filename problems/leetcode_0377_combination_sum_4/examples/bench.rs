//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0377_combination_sum_4 --example bench`
//!
//! n je najveći cilj; stvarni su od 4n/5 do n, i svaki poziv dobija drugi
//! ulaz. Ulaz čiji odgovor ne staje u i32 se odbacuje. Rasporedi:
//! - `many`: do 200 različitih brojeva, od n/10 do n;
//! - `few`: tri broja, od n/10 do n;
//! - `none`: do 200 parnih brojeva i neparan cilj, pa je odgovor nula.
//!
//! Vraćanje unazad je mereno dok traje razumno dugo. Još dva načina nisu
//! rešenja sa stranice: `pull` je tabela koja za svaki zbir čita ranije
//! zbirove, umesto da iz svakog upisuje u kasnije, a `unsorted` je `table`
//! bez uređivanja brojeva i bez ranijeg prekida.

use leetcode_0377_combination_sum_4::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [10, 20, 30, 100, 300, 1_000];
const ROUNDS: usize = 11;

type Input = (Vec<i32>, i32);

fn pull(nums: Vec<i32>, target: i32) -> i32 {
    let target = target as usize;
    let mut ways = vec![0_i32; target + 1];
    ways[0] = 1;
    for sum in 1..=target {
        let mut total = 0_i32;
        for &x in &nums {
            if x as usize <= sum {
                total = total.wrapping_add(ways[sum - x as usize]);
            }
        }
        ways[sum] = total;
    }
    ways[target]
}

fn unsorted(nums: Vec<i32>, target: i32) -> i32 {
    let target = target as usize;
    let mut ways = vec![0_i32; target + 1];
    ways[0] = 1;
    for sum in 0..target {
        let count = ways[sum];
        if count == 0 {
            continue;
        }
        for &x in &nums {
            if let Some(slot) = ways.get_mut(sum + x as usize) {
                *slot = slot.wrapping_add(count);
            }
        }
    }
    ways[target]
}

/// Broj rasporeda, ili `None` kad ne staje u i32.
fn exact(nums: &[i32], target: i32) -> Option<i32> {
    let mut ways = vec![1_u128];
    for sum in 1..=target {
        let parts = nums.iter().filter(|x| **x <= sum);
        ways.push(parts.fold(0, |a: u128, x| a.saturating_add(ways[(sum - x) as usize])));
    }
    i32::try_from(ways[target as usize]).ok()
}

fn inputs(layout: &str, n: i32) -> Vec<Input> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut list = Vec::new();
    while list.len() < 40 {
        let least = n / 10;
        let mut all: Vec<i32> = match layout {
            "none" => (1..=n / 2).map(|x| 2 * x).collect(),
            _ => (least..=n).collect(),
        };
        // mešanje, pa prvih nekoliko
        for i in (1..all.len()).rev() {
            all.swap(i, below(i as i32 + 1) as usize);
        }
        all.truncate(if layout == "few" { 3 } else { 200 });
        let mut target = n - below(n / 5);
        if layout == "none" {
            target = (target - 1) | 1;
        }
        if exact(&all, target).is_some() {
            list.push((all, target));
        }
    }
    list
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, list: &[Input], rounds: usize) -> f64 {
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                // kopije ulaza se prave pre merenja
                let batch: Vec<Input> = (0..5).flat_map(|_| list.to_vec()).collect();
                let batch = if rounds == 1 { list.to_vec() } else { batch };
                let count = batch.len();
                let start = Instant::now();
                for (nums, target) in batch {
                    black_box(solve(black_box(nums), black_box(target)));
                }
                spent += start.elapsed();
                calls += count;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let others: [(&str, Solution); 2] = [("pull", pull), ("unsorted", unsorted)];
    let mut sections = Vec::new();
    for layout in ["many", "few", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(others) {
                // Koliko dugo sme da traje pravljenje svakog rasporeda.
                let most = match layout {
                    "many" => 100,
                    "few" => 1_000,
                    _ => 30,
                };
                if name == "backtracking" && n > most {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                for (nums, target) in &list {
                    assert_eq!(Some(solve(nums.clone(), *target)), exact(nums, *target));
                }
                let slow = name == "backtracking" && n == 100 && layout == "many";
                let ns = measure(solve, &list, if slow { 1 } else { ROUNDS });
                println!("{layout:<5} n={n:>5}  {name:<13} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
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
