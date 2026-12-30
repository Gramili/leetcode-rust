//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0360_sort_transformed_array --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 200). Ulazi:
//! - `up`: a > 0, a teme je negde unutar niza;
//! - `down`: isto, a < 0;
//! - `side`: teme je levo ili desno od celog niza, pa su vrednosti već
//!   uređene, rastuće ili opadajuće.
//!
//! Dodatni oblici nisu rešenja sa stranice: `stable_sort` je prvo rešenje
//! sa `sort` umesto `sort_unstable`, a `branching` su dva pokazivača sa
//! običnim `if` i vrednostima koje se računaju pri svakom poređenju.

use leetcode_0360_sort_transformed_array::{SOLUTIONS, Solution, two_pointers};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 50, 100, 200];
const LAYOUTS: [&str; 3] = ["up", "down", "side"];
const ROUNDS: usize = 15;

fn stable_sort(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {
    let mut values: Vec<i32> = nums.iter().map(|x| a * x * x + b * x + c).collect();
    values.sort();
    values
}

/// Kao rešenje sa stranice, samo se pomeranje bira pravim grananjem.
fn branching(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {
    let f = |x: i32| a * x * x + b * x + c;
    let n = nums.len();
    let mut answer = vec![0; n];
    let (mut l, mut r) = (0, n);
    for step in 0..n {
        let (left, right) = (f(nums[l]), f(nums[r - 1]));
        let (take_left, slot) = if a >= 0 {
            (left > right, n - 1 - step)
        } else {
            (left < right, step)
        };
        if take_left {
            answer[slot] = left;
            l += 1;
        } else {
            answer[slot] = right;
            r -= 1;
        }
    }
    answer
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: i32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

type Input = (Vec<i32>, i32, i32, i32);

fn input(layout: &str, n: usize, random: &mut Random) -> Input {
    // `side`: brojevi do ±40 i |b| > 80|a|, pa je teme dalje od svih
    let top = if layout == "side" { 40 } else { 100 };
    let mut nums: Vec<i32> = (0..n).map(|_| random.below(2 * top + 1) - top).collect();
    nums.sort_unstable();
    let (a, b) = match layout {
        "side" => (1, 81 + random.below(20)),
        _ => (1 + random.below(100), random.below(101) - 50),
    };
    let b = if random.below(2) == 0 { b } else { -b };
    let a = if layout == "down" { -a } else { a };
    (nums, a, b, random.below(201) - 100)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// U vreme ulazi i oslobađanje ulaza i odgovora, jednako za sva rešenja.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    const BATCH: usize = 500;
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let batch: Vec<_> = (0..BATCH).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (nums, a, b, c) in batch {
                    black_box(solve(black_box(nums), black_box(a), black_box(b), c));
                }
                spent += start.elapsed();
                calls += BATCH;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("stable_sort", stable_sort), ("branching", branching)];
    let mut random = Random(77);
    for layout in LAYOUTS {
        for _ in 0..200 {
            let (nums, a, b, c) = input(layout, 30, &mut random);
            let expected = two_pointers::sort_transformed_array(nums.clone(), a, b, c);
            for (name, solve) in extra {
                assert_eq!(solve(nums.clone(), a, b, c), expected, "{name}");
            }
        }
    }
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>4}  {name:<17} {ns:>10.1} ns");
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
