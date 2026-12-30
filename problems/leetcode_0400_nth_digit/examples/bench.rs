//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0400_nth_digit --example bench`
//!
//! n je gornja granica; svaki poziv dobija drugačije n, najviše 10 %
//! manje. Pisanje redom se meri do 10.000.000 i za najveće n, gde jedan
//! poziv traje toliko da su dovoljna tri.
//!
//! Još dva načina nisu rešenja sa stranice: `narrow` je `digit_groups` sa
//! završnim deljenjem u 32 bita, a `table` ima unapred upisane krajeve
//! grupa i formulu bez oduzimanja.

use leetcode_0400_nth_digit::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 9] = [
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    1_000_000_000,
    i32::MAX,
];
const ROUNDS: usize = 15;

fn narrow(n: i32) -> i32 {
    let mut left = i64::from(n);
    let (mut first, mut length) = (1_i64, 1_i64);
    while left > 9 * first * length {
        left -= 9 * first * length;
        first *= 10;
        length += 1;
    }
    let (place, length) = (left as u32 - 1, length as u32);
    let number = first as u32 + place / length;
    (number / 10_u32.pow(length - 1 - place % length) % 10) as i32
}

fn table(n: i32) -> i32 {
    const ENDS: [u32; 8] = [
        9,
        189,
        2_889,
        38_889,
        488_889,
        5_888_889,
        68_888_889,
        788_888_889,
    ];
    const ONES: [u32; 9] = [
        1,
        11,
        111,
        1_111,
        11_111,
        111_111,
        1_111_111,
        11_111_111,
        111_111_111,
    ];
    let n = n as u32;
    let at = ENDS.iter().filter(|&&end| end < n).count();
    let length = at as u32 + 1;
    // Da svi brojevi pre grupe imaju isto toliko cifara, uz nule napred,
    // bilo bi ih za 1...1 više.
    let place = n - 1 + ONES[at];
    (place / length / 10_u32.pow(length - 1 - place % length) % 10) as i32
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32, slow: bool) -> f64 {
    let rounds = if slow { 3 } else { ROUNDS };
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < rounds {
        let inputs: Vec<i32> = (0..batch).map(|_| n - below(n / 10 + 1)).collect();
        let start = Instant::now();
        for &n in &inputs {
            black_box(solve(black_box(n)));
        }
        let spent = start.elapsed();
        // Serija se prvo povećava, dok ne traje bar 5 ms.
        if spent < Duration::from_millis(5) {
            batch *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / batch as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS
            .into_iter()
            .chain([("narrow", narrow as Solution), ("table", table as Solution)])
        {
            for k in 0..1_000 {
                let n = n - k % n;
                let want = SOLUTIONS[1].1(n);
                assert!(name == "write_digits" || solve(n) == want, "{name}: {n}");
            }
            let writes = name == "write_digits";
            if writes && n == 1_000_000_000 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n, writes && n == i32::MAX);
            println!("n={n:>10}  {name:<14} {ns:>13.1} ns");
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
