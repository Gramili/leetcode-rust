//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0421_maximum_xor_of_two_numbers --example bench`
//!
//! Na osi je dužina niza (zadatak dozvoljava do 200.000). Rasporedi:
//! - `random`: slučajni brojevi od 0 do 2^31 - 1;
//! - `complement`: uz svaki broj i njegov dopunski, izmešano. Tada
//!   uređenom nizu svi parovi isečaka ostaju do poslednjeg bita;
//! - `small`: brojevi od 0 do 1023, dakle 21 vodeća nula i ponavljanja;
//! - `sparse`: svaki drugi bit je nula kod svih brojeva, pa je nula i u
//!   odgovoru, a skup početaka to zna tek kad pročita ceo niz.
//!
//! `fast_hash` nije rešenje sa stranice: to je `prefix_set` sa heš
//! funkcijom od jednog množenja umesto podrazumevane. Ni `sort_only` nije
//! rešenje, nego samo sortiranje, bez traženja odgovora.

use leetcode_0421_maximum_xor_of_two_numbers::{SOLUTIONS, Solution};
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 200_000];
const ROUNDS: usize = 9;

/// Jedno množenje, pa viši bitovi pomešani u niže.
#[derive(Default)]
struct Multiply(u64);

impl Hasher for Multiply {
    fn finish(&self) -> u64 {
        self.0 ^ self.0 >> 32
    }
    fn write(&mut self, bytes: &[u8]) {
        for &byte in bytes {
            self.write_i32(byte.into());
        }
    }
    fn write_i32(&mut self, x: i32) {
        self.0 = (self.0 ^ x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    }
}

fn fast_hash(nums: Vec<i32>) -> i32 {
    let differ = nums.iter().fold(0, |all, x| all | (x ^ nums[0]));
    let mut answer = 0;
    let mut seen = HashSet::<i32, BuildHasherDefault<Multiply>>::default();
    for bit in (0..i32::BITS - differ.leading_zeros()).rev() {
        let wanted = answer << 1 | 1;
        seen.clear();
        let possible = nums.iter().any(|x| {
            let start = x >> bit;
            seen.insert(start);
            seen.contains(&(start ^ wanted))
        });
        answer = answer << 1 | i32::from(possible);
    }
    answer
}

fn sort_only(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    nums[0]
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

fn numbers(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    let top = if layout == "small" { 1 << 10 } else { 1 << 31 };
    let mut nums: Vec<i32> = (0..n).map(|_| random.below(top) as i32).collect();
    if layout == "sparse" {
        nums.iter_mut().for_each(|x| *x &= 0x5555_5555);
    }
    if layout == "complement" {
        for i in 0..n / 2 {
            nums[n / 2 + i] = i32::MAX ^ nums[i];
        }
        for i in (1..n).rev() {
            nums.swap(i, random.below(i as u64 + 1) as usize);
        }
    }
    nums
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch)
                    .map(|_| numbers(layout, n, &mut random))
                    .collect();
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
    let mut sections = Vec::new();
    for layout in ["random", "complement", "small", "sparse"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("fast_hash", fast_hash as Solution),
                ("sort_only", sort_only as Solution),
            ]) {
                // 100.000 brojeva je pet milijardi parova.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<10} n={n:>7}  {name:<13} {ns:>13.1} ns");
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
