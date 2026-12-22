//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0229_majority_element_2 --example bench`
//!
//! n je dužina niza; zadatak dozvoljava do 50.000. Tri rasporeda, svi
//! izmešani, sa vrednostima do milijardu:
//! - `two`: dve vrednosti, svaka tek preko trećine, ostalo različito;
//! - `one`: jedna vrednost zauzima 80 %;
//! - `none`: svi brojevi različiti, odgovor je prazan.

use leetcode_0229_majority_element_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut input = || -> Vec<i32> {
        // Vrednosti su redom x, x + korak...: različite, a razbacane.
        let base = next(1_000_000) as i32 - 999_000_000;
        let step = (1_900_000_000 / n) as i32;
        let mut nums: Vec<i32> = (0..n as i32).map(|i| base + i * step).collect();
        let (first, second) = (nums[next(n)], nums[next(n)]);
        match layout {
            "two" => {
                let third = n / 3 + 1;
                nums[..third].fill(first);
                nums[third..2 * third].fill(second);
            }
            "one" => nums[..n * 4 / 5].fill(first),
            _ => {}
        }
        for i in (1..n).rev() {
            nums.swap(i, next(i + 1));
        }
        nums
    };
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Vec<i32>> = (0..batch).map(|_| input()).collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(nums));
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
    for layout in ["two", "one", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
