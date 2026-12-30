//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0485_max_consecutive_ones --example bench`
//!
//! Na osi je dužina niza, do 100.000, koliko zadatak dozvoljava. Rasporedi:
//! `random` ima nulu u proseku na svakom drugom mestu, `rare` na svakom
//! stotom, `short` posle jedne ili dve jedinice, `ones` je bez nule, a
//! `zeros` bez jedinice.
//!
//! Način koji nije rešenje sa stranice: `split` deli niz po nulama gotovom
//! metodom `split`, pa uzima najduži deo.

use leetcode_0485_max_consecutive_ones::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn split(nums: Vec<i32>) -> i32 {
    nums.split(|&x| x == 0).map(<[i32]>::len).max().unwrap_or(0) as i32
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    if layout == "short" {
        let mut nums = Vec::with_capacity(n + 2);
        while nums.len() < n {
            nums.extend_from_slice(&[1, 1, 0][random.below(2) as usize..]);
        }
        nums.truncate(n);
        return nums;
    }
    let mut one = || match layout {
        "random" => random.below(2) != 0,
        "rare" => random.below(100) != 0,
        "ones" => true,
        _ => false,
    };
    (0..n).map(|_| i32::from(one())).collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for given in inputs {
                    black_box(solve(black_box(given)));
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
    let mut random = Random(7);
    for _ in 0..2_000 {
        let n = 1 + random.below(60) as usize;
        let nums = input("random", n, &mut random);
        assert_eq!(
            split(nums.clone()),
            SOLUTIONS[1].1(nums.clone()),
            "{nums:?}"
        );
    }

    let mut sections = Vec::new();
    for layout in ["random", "rare", "short", "ones", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("split", split as Solution)]) {
                // Bez nule: pet milijardi čitanja.
                if name == "brute_force" && layout == "ones" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
