//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0292_nim_game --example bench`
//!
//! n je broj kamenčića (zadatak dozvoljava do 2^31 - 1). Svaki poziv dobija
//! slučajan broj od n - 3 do n, pa se smenjuju sva četiri ostatka. Rekurzija
//! se meri do 30: za 100 bi trajala duže od veka.

use leetcode_0292_nim_game::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [10, 20, 30, 1_000, 100_000, 10_000_000, i32::MAX];

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32, slow: bool) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let inputs: Vec<i32> = (0..4_096)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            n - ((state >> 20) % 4) as i32
        })
        .map(|x| x.clamp(1, n))
        .collect();
    let (rounds, least) = if slow { (3, 0) } else { (15, 3) };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|round| {
            // prvo se nađe koliko poziva staje u krug, da sat ne bi smetao
            let mut calls = 1;
            loop {
                let start = Instant::now();
                for i in 0..calls {
                    black_box(solve(black_box(inputs[(i + round * 7) % inputs.len()])));
                }
                let spent = start.elapsed();
                if spent >= Duration::from_millis(least) {
                    break spent.as_nanos() as f64 / calls as f64;
                }
                calls *= 4;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            if name == "recursion" && n > 30 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n, name == "last_three" && n > 100_000_000);
            println!("n={n:>10}  {name:<12} {ns:>15.2} ns");
            fields.push(format!("\"{name}\": {ns:.2}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"any\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
