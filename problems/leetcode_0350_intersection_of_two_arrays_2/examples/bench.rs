//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0350_intersection_of_two_arrays_2 --example bench`
//!
//! n je dužina drugog niza (zadatak dozvoljava do 1.000), a vrednosti su od 0
//! do 1000. Ulazi:
//! - `random`: oba niza su iste dužine, slučajni;
//! - `short`: prvi niz ima 10 brojeva;
//! - `sorted`: iste dužine, oba već uređena;
//! - `sorted_short`: oba uređena, a prvi ima 10 brojeva.
//!
//! Još dva načina nisu rešenja sa stranice: `merge_only` i `gallop_only` su
//! dva pokazivača i skokovi bez uređivanja. Imaju smisla samo za uređen
//! ulaz, i odgovaraju na dodatno pitanje iz zadatka.

use leetcode_0350_intersection_of_two_arrays_2::{SOLUTIONS, Solution, two_pointers};
use std::cmp::Ordering;
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 3] = [10, 100, 1_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn numbers(n: usize, random: &mut Random) -> Vec<i32> {
    (0..n).map(|_| random.below(1_001) as i32).collect()
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let m = if layout.ends_with("short") { 10 } else { n };
    let (mut a, mut b) = (numbers(m, random), numbers(n, random));
    if layout.starts_with("sorted") {
        a.sort_unstable();
        b.sort_unstable();
    }
    (a, b)
}

const EXTRA: [(&str, Solution); 2] = [("merge_only", merge_only), ("gallop_only", gallop_only)];

/// Kao `two_pointers`, bez uređivanja.
fn merge_only(a: Vec<i32>, b: Vec<i32>) -> Vec<i32> {
    let (mut i, mut j) = (0, 0);
    let mut answer = Vec::new();
    while i < a.len() && j < b.len() {
        match a[i].cmp(&b[j]) {
            Ordering::Less => i += 1,
            Ordering::Greater => j += 1,
            Ordering::Equal => {
                answer.push(a[i]);
                i += 1;
                j += 1;
            }
        }
    }
    answer
}

/// Kao `gallop`, bez uređivanja; prvi niz je kraći ili jednak.
fn gallop_only(short: Vec<i32>, long: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::new();
    let mut at = 0;
    for x in short {
        let rest = &long[at..];
        let mut jump = 1;
        while jump <= rest.len() && rest[jump - 1] < x {
            jump *= 2;
        }
        let (low, high) = (jump / 2, (jump - 1).min(rest.len()));
        at += low + rest[low..high].partition_point(|&y| y < x);
        if long.get(at) == Some(&x) {
            answer.push(x);
            at += 1;
        }
    }
    answer
}

/// Oba dodatna oblika moraju da daju isto što i rešenje sa stranice.
fn check_extra() {
    let mut random = Random(77);
    for n in SIZES {
        for _ in 0..200 {
            let (a, b) = input("sorted_short", n, &mut random);
            let expected = two_pointers::intersect(a.clone(), b.clone());
            assert_eq!(merge_only(a.clone(), b.clone()), expected);
            assert_eq!(gallop_only(a, b), expected);
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza i oslobađanje memorije se ne mere.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(4, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (a, b) in batch {
                        black_box(solve(black_box(a), black_box(b)));
                    }
                    start.elapsed()
                });
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    check_extra();
    let mut sections = Vec::new();
    for layout in ["random", "short", "sorted", "sorted_short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                // Bez uređenog ulaza dva dodatna oblika ne važe.
                if name.ends_with("_only") && !layout.starts_with("sorted") {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<12} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
