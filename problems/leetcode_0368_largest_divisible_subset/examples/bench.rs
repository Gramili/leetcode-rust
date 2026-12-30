//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0368_largest_divisible_subset --example bench`
//!
//! n je broj brojeva (zadatak dozvoljava do 1.000), u slučajnom redosledu.
//! Rasporedi: `random` su slučajni brojevi do 2 · 10⁹, gde skoro niko nikoga
//! ne deli; `dense` su svi brojevi od 1 do n; `smooth` su slučajni proizvodi
//! činilaca 2, 3, 5 i 7, sa mnogo delilaca i dugim lancima.
//!
//! Još dva načina nisu rešenja sa stranice: `plain_table` je tabela koja
//! deljenje računa za svaki par, pre poređenja dužina, a `half_table` je
//! tabela koja ne gleda brojeve veće od polovine trenutnog.

use leetcode_0368_largest_divisible_subset::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [usize; 5] = [5, 10, 30, 100, 1_000];
const ROUNDS: usize = 15;

fn plain_table(mut nums: Vec<i32>) -> Vec<i32> {
    nums.sort_unstable();
    let mut lengths = vec![1; nums.len()];
    let mut previous: Vec<usize> = (0..nums.len()).collect();
    for i in 1..nums.len() {
        for j in 0..i {
            if nums[i] % nums[j] == 0 && lengths[j] >= lengths[i] {
                lengths[i] = lengths[j] + 1;
                previous[i] = j;
            }
        }
    }
    let mut at = (0..nums.len()).max_by_key(|&i| lengths[i]).unwrap();
    let mut answer = Vec::with_capacity(lengths[at]);
    for _ in 0..lengths[at] {
        answer.push(nums[at]);
        at = previous[at];
    }
    answer
}

fn half_table(mut nums: Vec<i32>) -> Vec<i32> {
    nums.sort_unstable();
    let mut lengths = vec![1; nums.len()];
    let mut previous: Vec<usize> = (0..nums.len()).collect();
    for i in 1..nums.len() {
        let half = nums[i] / 2;
        for j in 0..i {
            if nums[j] > half {
                break;
            }
            if lengths[j] >= lengths[i] && nums[i] % nums[j] == 0 {
                lengths[i] = lengths[j] + 1;
                previous[i] = j;
            }
        }
    }
    let mut at = (0..nums.len()).max_by_key(|&i| lengths[i]).unwrap();
    let mut answer = Vec::with_capacity(lengths[at]);
    for _ in 0..lengths[at] {
        answer.push(nums[at]);
        at = previous[at];
    }
    answer
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    let mut nums: Vec<i32> = Vec::with_capacity(2 * n);
    while nums.len() < n {
        for _ in nums.len()..n {
            nums.push(match layout {
                "random" => 1 + below(2_000_000_000) as i32,
                "dense" => 1 + nums.len() as i32,
                _ => {
                    let limit = 1 + below(2_000_000_000);
                    let mut x = 1;
                    loop {
                        let next = x * [2, 2, 3, 5, 7][below(5)];
                        if next > limit {
                            break x as i32;
                        }
                        x = next;
                    }
                }
            });
        }
        nums.sort_unstable();
        nums.dedup();
    }
    for i in (1..n).rev() {
        nums.swap(i, below(i + 1));
    }
    nums
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (20_000 / (n * n)).clamp(4, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (0, 0);
            while spent < 4_000_000 {
                let inputs: Vec<Vec<i32>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed().as_nanos();
                calls += batch;
            }
            spent as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "dense", "smooth"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("plain_table", plain_table as Solution),
                ("half_table", half_table as Solution),
            ]) {
                // Broj lanaca raste eksponencijalno.
                if name == "take_or_skip" && layout == "smooth" && n > 30 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>5}  {name:<17} {ns:>13.1} ns");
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
