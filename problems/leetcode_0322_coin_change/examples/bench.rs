//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0322_coin_change --example bench`
//!
//! `n` je najveći iznos; stvarni su od 4n/5 do n, i svaki poziv dobija drugi.
//! Vrednosti ima uvek 12. Rasporedi:
//! - `any`: slučajne vrednosti od 1 do n/4;
//! - `money`: 1, 2, 5, 10... do 5.000, kao pravi novac;
//! - `small`: od 1 do 12, pa odgovor ima mnogo kovanica;
//! - `none`: same parne vrednosti i neparan iznos, dakle odgovora nema.
//!
//! `search` u poslednjem rasporedu raste eksponencijalno, pa za veće n nije
//! meren. Još dva načina nisu rešenja sa stranice: `simple` je ista tabela,
//! ali iznos po iznos umesto deo po deo, a `by_sum` je tabela kod koje je
//! petlja po iznosima spolja.

use leetcode_0322_coin_change::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [30, 100, 300, 1_000, 3_000, 10_000];
const MONEY: [i32; 12] = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1_000, 2_000, 5_000];
const ROUNDS: usize = 15;

fn simple(coins: Vec<i32>, amount: i32) -> i32 {
    let never = amount as i16 + 1;
    let amount = amount as usize;
    let mut fewest = vec![never; amount + 1];
    fewest[0] = 0;
    for coin in coins {
        let coin = coin as usize;
        for sum in coin..=amount {
            fewest[sum] = fewest[sum].min(fewest[sum - coin] + 1);
        }
    }
    if fewest[amount] == never {
        -1
    } else {
        i32::from(fewest[amount])
    }
}

fn by_sum(coins: Vec<i32>, amount: i32) -> i32 {
    let never = amount + 1;
    let mut fewest = vec![never; amount as usize + 1];
    fewest[0] = 0;
    for sum in 1..=amount {
        let mut best = never;
        for &coin in &coins {
            if coin <= sum {
                best = best.min(fewest[(sum - coin) as usize] + 1);
            }
        }
        fewest[sum as usize] = best;
    }
    if fewest[amount as usize] == never {
        -1
    } else {
        fewest[amount as usize]
    }
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<(Vec<i32>, i32)> = (0..16)
                    .map(|_| {
                        let amount = n - below(n / 5);
                        let coins = match layout {
                            "any" => (0..12).map(|_| 1 + below(n / 4) as i32).collect(),
                            "money" => MONEY.to_vec(),
                            "small" => (1..=12).collect(),
                            _ => (0..12).map(|_| 2 + 2 * below(n / 8) as i32).collect(),
                        };
                        let odd = layout == "none" && amount.is_multiple_of(2);
                        (coins, amount as i32 - i32::from(odd))
                    })
                    .collect();
                let start = Instant::now();
                for (coins, amount) in inputs {
                    black_box(solve(black_box(coins), black_box(amount)));
                }
                spent += start.elapsed();
                calls += 16;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["any", "money", "small", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("simple", simple as Solution), ("by_sum", by_sum)])
            {
                if name == "search" && layout == "none" && n > 100 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<8} {ns:>12.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
