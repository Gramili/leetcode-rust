//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0313_super_ugly_number --example bench`
//!
//! n je redni broj traženog člana. Raspored je broj činilaca: 4, 30 ili 100,
//! slučajno izabranih među prvih 8, 60 ili 168 prostih brojeva. Sa 4 činioca
//! odgovor za veliko n ne bi stao u 32 bita, pa tamo n ide do 1.000.
//!
//! Tri načina nisu rešenja sa stranice: `heap` drži iste pokazivače u hipu,
//! kao trojke, `packed_heap` isto, ali sa kandidatom i činiocem u jednom u64,
//! a `all_products` u hip dodaje proizvod sa svakim činiocem.

use leetcode_0313_super_ugly_number::{SOLUTIONS, Solution};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 11;
const LAYOUTS: [(&str, usize, usize, &[i32]); 3] = [
    ("k4", 4, 8, &[1, 10, 100, 1_000]),
    ("k30", 30, 60, &[1, 10, 100, 1_000, 10_000, 100_000]),
    ("k100", 100, 168, &[1, 10, 100, 1_000, 10_000, 100_000]),
];

fn all_products(n: i32, primes: Vec<i32>) -> i32 {
    let mut heap = BinaryHeap::from([Reverse(1_i64)]);
    let (mut last, mut found) = (0, 0);
    while let Some(Reverse(x)) = heap.pop() {
        if x == last {
            continue;
        }
        last = x;
        found += 1;
        if found == n {
            break;
        }
        heap.extend(primes.iter().map(|&p| Reverse(x * i64::from(p))));
    }
    last as i32
}

fn heap(n: i32, primes: Vec<i32>) -> i32 {
    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    let first = primes.iter().map(|&p| Reverse((p, 0, p)));
    let mut heap: BinaryHeap<_> = first.collect();
    while ugly.len() < n {
        let Some(mut top) = heap.peek_mut() else {
            break;
        };
        let Reverse((candidate, at, p)) = *top;
        if candidate != ugly[ugly.len() - 1] {
            ugly.push(candidate);
        }
        *top = Reverse((p.saturating_mul(ugly[at + 1]), at + 1, p));
    }
    ugly[n - 1]
}

fn packed_heap(n: i32, primes: Vec<i32>) -> i32 {
    let pack = |value: i32, k: usize| Reverse(((value as u64) << 32) | k as u64);
    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    let mut at = vec![0; primes.len()];
    let first = primes.iter().enumerate().map(|(k, &p)| pack(p, k));
    let mut heap: BinaryHeap<_> = first.collect();
    while ugly.len() < n {
        let Some(mut top) = heap.peek_mut() else {
            break;
        };
        let candidate = (top.0 >> 32) as i32;
        let k = top.0 as u32 as usize;
        if candidate != ugly[ugly.len() - 1] {
            ugly.push(candidate);
        }
        at[k] += 1;
        *top = pack(primes[k].saturating_mul(ugly[at[k]]), k);
    }
    ugly[n - 1]
}

fn primes() -> Vec<i32> {
    let prime = |x: &i32| (2..*x).take_while(|d| d * d <= *x).all(|d| x % d != 0);
    (2..=1_000).filter(prime).collect()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// k različitih među prvih `from` prostih, za koje n-ti član staje.
    fn choose(&mut self, n: i32, k: usize, from: usize) -> Vec<i32> {
        loop {
            let mut pool = primes()[..from].to_vec();
            for i in 0..k {
                let j = i + self.below(from - i);
                pool.swap(i, j);
            }
            pool.truncate(k);
            pool.sort_unstable();
            if n < 500 || SOLUTIONS[1].1(n, pool.clone()) < i32::MAX {
                return pool;
            }
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Pozivi redom dobijaju 64 različita
/// spiska; za n od 10.000 naviše osam.
fn measure(solve: Solution, n: i32, k: usize, from: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let lists: Vec<Vec<i32>> = (0..if n < 10_000 { 64 } else { 8 })
        .map(|_| random.choose(n, k, from))
        .collect();
    let start = Instant::now();
    black_box(solve(n, lists[0].clone()));
    let single = start.elapsed();
    if single > Duration::from_millis(400) {
        return single.as_nanos() as f64;
    }
    let batch = (500_000 / single.as_nanos().max(1)).clamp(1, 2_000) as usize;
    let mut next = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        next += 1;
                        lists[next % lists.len()].clone()
                    })
                    .collect();
                let start = Instant::now();
                for list in inputs {
                    black_box(solve(black_box(n), black_box(list)));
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
    let others: [(&str, Solution); 3] = [
        ("heap", heap),
        ("packed_heap", packed_heap),
        ("all_products", all_products),
    ];
    let mut random = Random(7);
    for n in 1..300 {
        let list = random.choose(n, 20, 40);
        let right = SOLUTIONS[1].1(n, list.clone());
        for (name, solve) in others {
            assert_eq!(solve(n, list.clone()), right, "{name}: {n}");
        }
    }
    let mut sections = Vec::new();
    for (layout, k, from, sizes) in LAYOUTS {
        let mut rows = Vec::new();
        for &n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(others) {
                // provera redom ide do odgovora: sa 4 činioca su to milijarde
                let slow = name == "check_each" && n > if k == 4 { 100 } else { 10_000 };
                if slow || (name == "all_products" && n > 10_000) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, n, k, from);
                println!("{layout:<5} n={n:>7}  {name:<13} {ns:>14.1} ns");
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
