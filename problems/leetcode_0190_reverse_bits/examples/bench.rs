//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0190_reverse_bits --example bench`
//!
//! `n` je koliko brojeva se obrće zaredom, a upisano vreme je za svih n.
//! Rasporedi: brojevi iz niza, nezavisni jedan od drugog, i lanac u kome
//! sledeći ulaz zavisi od prethodnog rezultata. `library` nije rešenje sa
//! stranice, nego `u32::reverse_bits`.

use leetcode_0190_reverse_bits::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;
/// Koliko se brojeva obrne između dva čitanja sata.
const WORK: usize = 100_000;

fn library(n: i32) -> i32 {
    (n as u32).reverse_bits() as i32
}

/// Dozvoljeni ulazi: parni brojevi od 0 do 2^31 - 2.
fn numbers(seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    (0..WORK)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as i32 & 0x7FFF_FFFE
        })
        .collect()
}

/// Svaki poziv ide preko pokazivača na funkciju, pa prevodilac ne može da
/// ga umetne u petlju ni da više brojeva obradi odjednom.
fn run(solve: Solver, layout: &str, nums: &[i32]) {
    if layout == "array" {
        for &x in nums {
            black_box(solve(x));
        }
    } else {
        let mut last = 0;
        for &x in nums {
            last = solve(x ^ last);
        }
        black_box(last);
    }
}

/// Medijana za n brojeva, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut groups) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                seed += 1;
                let nums = numbers(seed);
                let solve = black_box(solve);
                let start = Instant::now();
                for group in nums.chunks_exact(n) {
                    run(solve, layout, group);
                }
                spent += start.elapsed();
                groups += WORK / n;
            }
            spent.as_nanos() as f64 / groups as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["array", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("library", library as Solver)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>11.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
