//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0287_find_the_duplicate_number --example bench`
//!
//! n je najveća vrednost, a niz ima n + 1 brojeva (zadatak dozvoljava n do
//! 100.000). Rasporedi: `shuffled` je izmešan, sa jednim brojem dvaput;
//! `repeated` je izmešan, a ponovljen broj zauzima pola niza; `chain` je
//! najgori za lanac: slučajnim redom prolazi kroz sva mesta, pa se tek sa
//! poslednjeg vrati na neko ranije.
//!
//! Još tri načina nisu rešenja sa stranice: `brent` je drugi postupak za
//! početak kruga, `sorting` uredi niz (zadatak to zabranjuje), a `buckets`
//! je `count_half` sa podelom na 512 delova umesto na dva.

use leetcode_0287_find_the_duplicate_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [10, 30, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn brent(nums: Vec<i32>) -> i32 {
    let next = |at: usize| nums[at] as usize;
    // Prva faza: dužina kruga.
    let (mut window, mut length) = (1, 1);
    let (mut tortoise, mut hare) = (0, next(0));
    while tortoise != hare {
        if length == window {
            tortoise = hare;
            window *= 2;
            length = 0;
        }
        hare = next(hare);
        length += 1;
    }
    // Druga faza: razmak je ceo krug, pa se sretnu na ulazu.
    let (mut behind, mut ahead) = (0, 0);
    for _ in 0..length {
        ahead = next(ahead);
    }
    while behind != ahead {
        behind = next(behind);
        ahead = next(ahead);
    }
    behind as i32
}

fn buckets(nums: Vec<i32>) -> i32 {
    // Dva kruga su dovoljna do 2^18, a zadatak ide do 100.000.
    let n = nums.len() - 1;
    let mut high = [0_u32; 512];
    for &x in &nums {
        high[x as usize >> 9] += 1;
    }
    // koliko različitih vrednosti od 1 do n ima u delu `part`
    let room = |part: usize| (n + 1).min((part + 1) << 9) - (part << 9).max(1);
    let part = (0..=n >> 9).find(|&part| high[part] as usize > room(part));
    let part = part.expect("neki se ponavlja");
    let mut low = [0_u32; 512];
    for &x in &nums {
        low[x as usize & 511] += u32::from(x as usize >> 9 == part);
    }
    let rest = low.iter().position(|&count| count > 1);
    (part << 9 | rest.expect("neki se ponavlja")) as i32
}

fn sorting(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    let twice = nums.windows(2).find(|w| w[0] == w[1]);
    twice.expect("neki se ponavlja")[0]
}

fn inputs(layout: &str, n: usize, count: usize, state: &mut u64) -> Vec<Vec<i32>> {
    let mut below = |limit: usize| {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let mut order: Vec<i32> = (1..=n as i32).collect();
            for i in (1..n).rev() {
                order.swap(i, below(i + 1));
            }
            if layout == "chain" {
                // lanac prolazi kroz sva mesta redom iz `order`
                let mut nums = vec![0; n + 1];
                let mut at = 0;
                for &to in &order {
                    nums[at] = to;
                    at = to as usize;
                }
                nums[at] = order[below(n)];
                return nums;
            }
            let duplicate = order[0];
            if layout == "repeated" {
                order.truncate(n / 2 + 1);
            }
            order.resize(n + 1, duplicate);
            for i in (1..=n).rev() {
                order.swap(i, below(i + 1));
            }
            order
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje se
/// ne mere: kod kratkih nizova duže traju od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (100_000 / n).clamp(8, 500);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < (3_000_000 / n).min(20_000) {
                let batch = inputs(layout, n, size, &mut state);
                spent += without_free(|| {
                    let start = Instant::now();
                    for nums in batch {
                        black_box(solve(black_box(nums)));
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
    // Dodatni načini nemaju test, pa se ovde porede sa izabranim.
    let mut state = 7;
    for layout in ["shuffled", "repeated", "chain"] {
        for n in [1, 2, 10, 511, 512, 513, 5_000] {
            for nums in inputs(layout, n, 20, &mut state) {
                let answer = SOLUTIONS[4].1(nums.clone());
                assert_eq!(brent(nums.clone()), answer);
                assert_eq!(sorting(nums.clone()), answer);
                assert_eq!(buckets(nums), answer);
            }
        }
    }
    let mut sections = Vec::new();
    for layout in ["shuffled", "repeated", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("brent", brent as Solver),
                ("sorting", sorting as Solver),
                ("buckets", buckets as Solver),
            ]) {
                // Kvadratno: za 100.000 brojeva su to milijarde poređenja.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
