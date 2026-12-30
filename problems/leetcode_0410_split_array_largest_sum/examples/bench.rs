//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0410_split_array_largest_sum --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 1000), a brojevi su od 0 do 10^6.
//! Rasporedi: `one` je k = 1, `two` k = 2, `ten` k = 10 i `many` najveće
//! dozvoljeno k (50, a kod kraćih nizova n). `zeros` je k = 10, uz devet
//! nula na svaki veliki broj.
//!
//! Još dva načina nisu rešenja sa stranice: `wide` je pretraga po odgovoru
//! sa uobičajenim granicama (najveći broj i ukupan zbir), a `jumps` umesto
//! punjenja broj po broj kraj dela traži polovljenjem u zbirovima.

use leetcode_0410_split_array_largest_sum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 300, 1_000];
const ROUNDS: usize = 15;

fn wide(nums: Vec<i32>, k: i32) -> i32 {
    let fits = |limit: i32| {
        let (mut parts, mut sum) = (1, 0);
        for &x in &nums {
            if sum + x > limit {
                parts += 1;
                if parts > k {
                    return false;
                }
                sum = 0;
            }
            sum += x;
        }
        true
    };
    let mut low = nums.iter().copied().max().unwrap_or(0);
    let mut high = nums.iter().sum();
    while low < high {
        let middle = low + (high - low) / 2;
        if fits(middle) {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}

fn jumps(nums: Vec<i32>, k: i32) -> i32 {
    let mut sums = Vec::with_capacity(nums.len());
    let (mut total, mut largest) = (0, 0);
    for &x in &nums {
        total += x;
        largest = largest.max(x);
        sums.push(total);
    }
    let fill = |limit: i32| -> Result<i32, i32> {
        let (mut at, mut before) = (0, 0);
        let (mut heaviest, mut needed) = (0, i32::MAX);
        for _ in 0..k {
            at += sums[at..].partition_point(|&s| s - before <= limit);
            heaviest = heaviest.max(sums[at - 1] - before);
            if at == sums.len() {
                return Ok(heaviest);
            }
            needed = needed.min(sums[at] - before);
            before = sums[at - 1];
        }
        Err(needed)
    };
    let share = (total + k - 1) / k;
    let (mut low, mut high) = (largest.max(share), total.min(share + largest));
    while low < high {
        let middle = low + (high - low) / 2;
        match fill(middle) {
            Ok(heaviest) => high = heaviest,
            Err(needed) => low = needed,
        }
    }
    low
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize, k: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (20_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|_| {
                                if layout == "zeros" && below(10) > 0 {
                                    0
                                } else {
                                    below(1_000_001) as i32
                                }
                            })
                            .collect()
                    })
                    .collect();
                // spor način ne mora da potroši celu gomilu
                let start = Instant::now();
                let mut done = 0;
                for part in inputs.chunks(1 + batch / 20) {
                    for nums in part {
                        black_box(solve(black_box(nums.clone()), k));
                    }
                    done += part.len();
                    if start.elapsed() > Duration::from_millis(20) {
                        break;
                    }
                }
                spent += start.elapsed();
                calls += done;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["one", "two", "ten", "many", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let k = match layout {
                "one" => 1,
                "two" => 2,
                "many" => n.min(50),
                _ => 10,
            } as i32;
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("wide", wide as Solution), ("jumps", jumps as Solution)])
            {
                let ns = measure(solve, layout, n, k);
                println!("{layout:<6} n={n:>5}  {name:<14} {ns:>12.1} ns");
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
