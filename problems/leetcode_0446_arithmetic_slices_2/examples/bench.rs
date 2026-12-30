//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0446_arithmetic_slices_2 --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 1.000). Oblici:
//! - `random`: slučajni brojevi iz celog raspona i32, skoro bez odgovora;
//! - `steps`: isti korak od početka do kraja, slučajan početak i korak;
//! - `repeats`: slučajni brojevi od 0 do n / 4, pa se svaki ponavlja oko
//!   četiri puta.
//!
//! `place_pairs` nije rešenje sa stranice: tabela po parovima mesta, a mesta
//! prethodnika se nalaze heš tabelom „vrednost → mesta“.

use leetcode_0446_arithmetic_slices_2::{SOLUTIONS, Solution};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;

fn place_pairs(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    let mut places: HashMap<i64, Vec<usize>> = HashMap::with_capacity(n);
    for (i, &x) in nums.iter().enumerate() {
        places.entry(i64::from(x)).or_default().push(i);
    }
    // ways[j * n + i]: podnizovi od bar tri člana čija su poslednja dva
    // mesta j i i
    let mut ways = vec![0_u32; n * n];
    let mut total = 0;
    for i in 0..n {
        for j in 0..i {
            let before = 2 * i64::from(nums[j]) - i64::from(nums[i]);
            let Some(found) = places.get(&before) else {
                continue;
            };
            let earlier = found.iter().take_while(|&&k| k < j);
            let sum = earlier.map(|&k| ways[k * n + j] + 1).sum::<u32>();
            ways[j * n + i] = sum;
            total += sum;
        }
    }
    total as i32
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> i64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit) as i64
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    match layout {
        "random" => (0..n)
            .map(|_| (random.below(1 << 32) - (1 << 31)) as i32)
            .collect(),
        "steps" => {
            let start = random.below(1_000) as i32;
            let step = random.below(100) as i32 + 1;
            let sign = 1 - 2 * random.below(2) as i32;
            (0..n as i32).map(|i| start + sign * step * i).collect()
        }
        _ => (0..n)
            .map(|_| random.below(n as u64 / 4 + 1) as i32)
            .collect(),
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / (n * n)).clamp(1, 200);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Vec<i32>> =
                    (0..batch).map(|_| make(layout, n, &mut random)).collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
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
    // Dodatni način mora da daje iste odgovore kao rešenja.
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    for layout in ["random", "steps", "repeats"] {
        for n in SIZES {
            let nums = make(layout, n, &mut random);
            let answers = [SOLUTIONS[1].1, SOLUTIONS[2].1, place_pairs].map(|f| f(nums.clone()));
            assert!(answers.iter().all(|a| *a == answers[0]), "{layout} {n}");
            println!("{layout:<8} n={n:>5}  odgovor {}", answers[0]);
        }
    }

    let mut sections = Vec::new();
    for layout in ["random", "steps", "repeats"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("place_pairs", place_pairs as Solution)])
            {
                // I bez ijednog odgovora ovo je kubno.
                if name == "enumerate_all" && n > 300 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>5}  {name:<14} {ns:>13.1} ns");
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
