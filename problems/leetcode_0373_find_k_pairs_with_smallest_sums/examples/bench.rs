//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0373_find_k_pairs_with_smallest_sums --example bench`
//!
//! n je k, broj traženih parova (zadatak dozvoljava do 10.000). Rasporedi:
//! - `random`: dva niza od po k slučajnih brojeva;
//! - `column`: prvi niz je gust, a drugi redak, pa svaki uzet par otvori nov
//!   red i gomila naraste na k;
//! - `row`: obrnuto, svi parovi su iz prvog reda;
//! - `square`: dva niza od po √k brojeva, dakle traže se svi parovi;
//! - `equal`: svi brojevi su isti.
//!
//! `pop_push` i `all_rows` nisu rešenja sa stranice, nego gomila bez izmene
//! vrha u mestu i gomila sa svim redovima od početka.

use leetcode_0373_find_k_pairs_with_smallest_sums::{SOLUTIONS, Solution};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;
type Input = (Vec<i32>, Vec<i32>, i32);

fn entry(nums1: &[i32], nums2: &[i32], i: usize, j: usize) -> Reverse<(i64, usize, usize)> {
    Reverse((i64::from(nums1[i]) + i64::from(nums2[j]), i, j))
}

fn pop_push(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    let mut heap = BinaryHeap::from([entry(&nums1, &nums2, 0, 0)]);
    let mut pairs = Vec::new();
    while pairs.len() < k as usize {
        let Some(Reverse((_, i, j))) = heap.pop() else {
            break;
        };
        pairs.push(vec![nums1[i], nums2[j]]);
        if j + 1 < nums2.len() {
            heap.push(entry(&nums1, &nums2, i, j + 1));
        }
        if j == 0 && i + 1 < nums1.len() {
            heap.push(entry(&nums1, &nums2, i + 1, 0));
        }
    }
    pairs
}

fn all_rows(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    let rows = nums1.len().min(k as usize);
    let mut heap: BinaryHeap<_> = (0..rows).map(|i| entry(&nums1, &nums2, i, 0)).collect();
    let mut pairs = Vec::new();
    while pairs.len() < k as usize {
        let Some(Reverse((_, i, j))) = heap.pop() else {
            break;
        };
        pairs.push(vec![nums1[i], nums2[j]]);
        if j + 1 < nums2.len() {
            heap.push(entry(&nums1, &nums2, i, j + 1));
        }
    }
    pairs
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// Uređen niz slučajnih brojeva iz raspona širine `span`, oko nule.
    fn side(&mut self, len: usize, span: usize) -> Vec<i32> {
        let mut nums: Vec<i32> = (0..len)
            .map(|_| (self.below(span) as i64 - span as i64 / 2) as i32)
            .collect();
        nums.sort_unstable();
        nums
    }

    fn input(&mut self, layout: &str, k: usize) -> Input {
        const WIDE: usize = 2_000_000_000;
        // razmak od bar 100.000 je veći od celog gustog niza
        let sparse: Vec<i32> = (0..k as i32).map(|i| i * 100_000).collect();
        let (nums1, nums2) = match layout {
            "random" => (self.side(k, WIDE), self.side(k, WIDE)),
            "column" => (self.side(k, 100_000), sparse),
            "row" => (sparse, self.side(k, 100_000)),
            "square" => {
                let len = (k as f64).sqrt().ceil() as usize;
                (self.side(len, WIDE), self.side(len, WIDE))
            }
            _ => (vec![7; k], vec![-7; k]),
        };
        (nums1, nums2, k as i32)
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije nizove.
fn measure(solve: Solution, layout: &str, k: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / k).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Input> = (0..batch).map(|_| random.input(layout, k)).collect();
                let start = Instant::now();
                for (nums1, nums2, k) in inputs {
                    black_box(solve(black_box(nums1), black_box(nums2), black_box(k)));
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
    for layout in ["random", "column", "row", "square", "equal"] {
        let mut rows = Vec::new();
        for k in SIZES {
            let mut fields = vec![format!("\"n\": {k}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("pop_push", pop_push as Solution),
                ("all_rows", all_rows as Solution),
            ]) {
                // Dva niza od po 10.000 daju sto miliona parova, preko 1,5 GB.
                if name == "brute_force" && k > 1_000 && layout != "square" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, k);
                println!("{layout:<6} k={k:>6}  {name:<12} {ns:>13.1} ns");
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
