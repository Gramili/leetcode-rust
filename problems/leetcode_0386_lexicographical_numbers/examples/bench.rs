//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0386_lexicographical_numbers --example bench`
//!
//! n je gornja granica (zadatak dozvoljava do 50.000). Svaki poziv dobija
//! drugačije n, do 10 % manje od navedenog.
//!
//! Još tri načina nisu rešenja sa stranice: `one_by_one` je `next_number`
//! koji iz svakog broja računa tačno jedan sledeći, `number_key` uređuje
//! brojeve po ciframa dopunjenim nulama, bez teksta, a `tree_runs` je
//! `digit_tree` koji braću bez nastavaka upisuje odjednom.

use leetcode_0386_lexicographical_numbers::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 5] = [10, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 15;

fn one_by_one(n: i32) -> Vec<i32> {
    let mut order = Vec::with_capacity(n as usize);
    let last_parent = n / 10;
    let mut x = 1;
    for _ in 0..n {
        order.push(x);
        if x <= last_parent {
            x *= 10;
        } else {
            while x % 10 == 9 || x == n {
                x /= 10;
            }
            x += 1;
        }
    }
    order
}

fn number_key(n: i32) -> Vec<i32> {
    let mut all: Vec<i32> = (1..=n).collect();
    all.sort_unstable_by_key(|&x| {
        let digits = x.ilog10();
        (x * 10_i32.pow(4 - digits), digits)
    });
    all
}

fn tree_runs(n: i32) -> Vec<i32> {
    fn visit(first: i32, n: i32, order: &mut Vec<i32>) {
        let last = (first / 10 * 10 + 9).min(n);
        if first > n / 10 {
            order.extend(first..=last);
            return;
        }
        for x in first..=last {
            order.push(x);
            if x <= n / 10 {
                visit(x * 10, n, order);
            }
        }
    }
    let mut order = Vec::with_capacity(n as usize);
    visit(1, n, &mut order);
    order
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let inputs: Vec<i32> = (0..batch).map(|_| n - below(n / 10 + 1)).collect();
        let start = Instant::now();
        for &n in &inputs {
            black_box(solve(black_box(n)));
        }
        let spent = start.elapsed();
        // serija se prvo povećava, dok ne traje bar 5 ms
        if spent < Duration::from_millis(5) {
            batch *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / batch as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain([
            ("one_by_one", one_by_one as Solution),
            ("number_key", number_key as Solution),
            ("tree_runs", tree_runs as Solution),
        ]) {
            assert_eq!(solve(n), SOLUTIONS[0].1(n), "{name}");
            let ns = measure(solve, n);
            println!("n={n:>6}  {name:<12} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"numbers\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
