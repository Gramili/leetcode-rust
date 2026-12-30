//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0496_next_greater_element_1 --example bench`
//!
//! Na osi je dužina oba niza, do 1.000, koliko zadatak dozvoljava: pita se
//! za svaki broj, slučajnim redom. Rasporedi u `nums2`: `random` je
//! slučajan red brojeva od 0 do 10.000, `down` su isti takvi brojevi
//! opadajuće, `up` rastuće, a `small` su brojevi od 0 do n - 1, slučajno.
//!
//! Način koji nije rešenje sa stranice: `sorted_pairs` ima isti stek, a
//! parove (broj, odgovor) uredi i traži polovljenjem.

use leetcode_0496_next_greater_element_1::{SOLUTIONS, Solution, brute_force};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const ROUNDS: usize = 11;
const EXTRA: [(&str, Solution); 1] = [("sorted_pairs", sorted_pairs)];

fn sorted_pairs(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    let mut pairs = Vec::with_capacity(nums2.len());
    let mut waiting: Vec<i32> = Vec::new();
    for x in nums2 {
        while let Some(&top) = waiting.last() {
            if top > x {
                break;
            }
            pairs.push((top, x));
            waiting.pop();
        }
        waiting.push(x);
    }
    pairs.sort_unstable();
    let find = |x: &i32| match pairs.binary_search_by_key(x, |pair| pair.0) {
        Ok(i) => pairs[i].1,
        Err(_) => -1,
    };
    nums1.iter().map(find).collect()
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

fn shuffle(items: &mut [i32], random: &mut Random) {
    for i in (1..items.len()).rev() {
        items.swap(i, random.below(i as u64 + 1) as usize);
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let largest = if layout == "small" {
        n as i32 - 1
    } else {
        10_000
    };
    // n različitih brojeva: početak mešanja po Fišeru i Jejtsu
    let mut all: Vec<i32> = (0..=largest).collect();
    for i in 0..n {
        let j = i + random.below((all.len() - i) as u64) as usize;
        all.swap(i, j);
    }
    let mut nums2 = all[..n].to_vec();
    match layout {
        "up" => nums2.sort_unstable(),
        "down" => nums2.sort_unstable_by(|a, b| b.cmp(a)),
        _ => {}
    }
    let mut nums1 = nums2.clone();
    shuffle(&mut nums1, random);
    (nums1, nums2)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (50_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for given in inputs {
                    let (nums1, nums2) = black_box(given);
                    black_box(solve(nums1, nums2));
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
    for _ in 0..500 {
        let n = 1 + random.below(60) as usize;
        let (nums1, nums2) = input("random", n, &mut random);
        assert_eq!(
            sorted_pairs(nums1.clone(), nums2.clone()),
            brute_force::next_greater_element(nums1, nums2)
        );
    }

    let mut sections = Vec::new();
    for layout in ["random", "down", "up", "small"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>8}  {name:<16} {ns:>13.1} ns");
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
