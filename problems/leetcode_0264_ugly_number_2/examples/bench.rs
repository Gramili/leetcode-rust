//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0264_ugly_number_2 --example bench`
//!
//! Ulaz je samo broj n (zadatak dozvoljava do 1690), pa je svaki poziv iste
//! veličine isti. Provera redom za n = 1690 prolazi kroz dve milijarde
//! brojeva, i zato je merena samo jednom.
//!
//! Četiri načina nisu rešenja sa stranice: `once` je hip u koji svaki broj
//! uđe tačno jednom, `products` pravi sve ružne `i32` pa izdvaja n-ti,
//! `table` čita gotov niz, izračunat pri prevođenju, a `multiply` je
//! `three_pointers` koji u svakom krugu ponovo množi sva tri proizvoda.

use leetcode_0264_ugly_number_2::{SOLUTIONS, Solver};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [1, 10, 50, 100, 1_000, 1_690];
const ROUNDS: usize = 15;

/// x se množi samo činiocima koji nisu manji od njegovog najvećeg, pa svaki
/// broj nastaje na jedan način: prvo dvojke, zatim trojke, zatim petice.
fn once(n: i32) -> i32 {
    let mut heap = BinaryHeap::from([Reverse(1_i64)]);
    for _ in 1..n {
        let Some(Reverse(x)) = heap.pop() else { break };
        heap.push(Reverse(5 * x));
        if x % 5 != 0 {
            heap.push(Reverse(3 * x));
            if x % 3 != 0 {
                heap.push(Reverse(2 * x));
            }
        }
    }
    heap.pop().map_or(0, |Reverse(x)| x as i32)
}

fn multiply(n: i32) -> i32 {
    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    let (mut i2, mut i3, mut i5) = (0, 0, 0);
    while ugly.len() < n {
        let (a, b, c) = (2 * ugly[i2], 3 * ugly[i3], 5 * ugly[i5]);
        let next = a.min(b).min(c);
        ugly.push(next);
        i2 += usize::from(a == next);
        i3 += usize::from(b == next);
        i5 += usize::from(c == next);
    }
    ugly[n - 1]
}

fn products(n: i32) -> i32 {
    const TOP: i64 = i32::MAX as i64;
    let mut all = Vec::with_capacity(1_691);
    let mut fives = 1_i64;
    while fives <= TOP {
        let mut threes = fives;
        while threes <= TOP {
            let mut x = threes;
            while x <= TOP {
                all.push(x as i32);
                x *= 2;
            }
            threes *= 3;
        }
        fives *= 5;
    }
    *all.select_nth_unstable(n as usize - 1).1
}

const fn build() -> [i32; 1_690] {
    let mut ugly = [1; 1_690];
    let (mut i2, mut i3, mut i5, mut at) = (0, 0, 0, 1);
    while at < ugly.len() {
        let (a, b, c) = (2 * ugly[i2], 3 * ugly[i3], 5 * ugly[i5]);
        let ab = if a < b { a } else { b };
        let next = if ab < c { ab } else { c };
        ugly[at] = next;
        i2 += (a == next) as usize;
        i3 += (b == next) as usize;
        i5 += (c == next) as usize;
        at += 1;
    }
    ugly
}

fn table(n: i32) -> i32 {
    static UGLY: [i32; 1_690] = build();
    UGLY[n as usize - 1]
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, n: i32) -> f64 {
    let start = Instant::now();
    black_box(solve(black_box(n)));
    let single = start.elapsed();
    if single > Duration::from_secs(1) {
        return single.as_nanos() as f64;
    }
    let batch = (500_000 / single.as_nanos().max(1)).clamp(1, 10_000) as usize;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let start = Instant::now();
                for _ in 0..batch {
                    black_box(solve(black_box(n)));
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
    let others: [(&str, Solver); 4] = [
        ("once", once),
        ("products", products),
        ("table", table),
        ("multiply", multiply),
    ];
    for n in 1..=1_690 {
        let right = products(n);
        for solve in [once, table, multiply] {
            assert_eq!(solve(n), right, "{n}");
        }
    }
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain(others) {
            let ns = measure(solve, n);
            println!("n={n:>5}  {name:<15} {ns:>15.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = rows.join(",\n");
    std::fs::write(&path, format!("{{\n  \"n\": [\n{body}\n  ]\n}}\n")).expect("upis bench.json");
    println!("-> {path}");
}
