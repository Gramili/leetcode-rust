//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0479_largest_palindrome_product --example bench`
//!
//! n je broj cifara činilaca, od 1 do 8. Svi parovi se mere samo do n = 4:
//! za n = 5 ih je četiri milijarde.
//!
//! Još dva načina nisu rešenja sa stranice. `pruned` su svi parovi od
//! najvećih, uz prekid čim proizvod ne može da pobedi najbolji. `eleven` su
//! palindromi naniže, ali se probaju samo činioci deljivi sa 11.

use leetcode_0479_largest_palindrome_product::{FULL, SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 11;

fn reversed(mut number: i64) -> i64 {
    let mut out = 0;
    while number > 0 {
        out = out * 10 + number % 10;
        number /= 10;
    }
    out
}

fn pruned(n: i32) -> i32 {
    let (end, mut best) = (10_i64.pow(n as u32), 0);
    for a in (end / 10..end).rev() {
        if a * a <= best {
            break;
        }
        for b in (end / 10..=a).rev() {
            let product = a * b;
            if product <= best {
                break;
            }
            if reversed(product) == product {
                best = product;
            }
        }
    }
    (best % 1337) as i32
}

fn eleven(n: i32) -> i32 {
    if n == 1 {
        return 9;
    }
    let end = 10_i64.pow(n as u32);
    let largest = (end - 1) / 11 * 11;
    for upper in (end / 10..end).rev() {
        let palindrome = upper * end + reversed(upper);
        // činilac deljiv sa 11 ne mora da bude veći od dva, pa se ide i
        // ispod korena, dok drugi činilac staje u n cifara
        let mut factor = largest;
        while factor * (end - 1) >= palindrome {
            if palindrome % factor == 0 {
                return (palindrome % 1337) as i32;
            }
            factor -= 11;
        }
    }
    unreachable!()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32) -> f64 {
    // Koliko poziva staje u oko 2 ms; sat se čita samo oko cele grupe.
    let start = Instant::now();
    black_box(solve(black_box(n)));
    let once = start.elapsed().max(Duration::from_nanos(20));
    let calls = (2_000_000 / once.as_nanos()).clamp(1, 100_000) as usize;
    let rounds = if once > Duration::from_millis(500) {
        3
    } else {
        ROUNDS
    };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let start = Instant::now();
            for _ in 0..calls {
                black_box(solve(black_box(n)));
            }
            start.elapsed().as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut rows = Vec::new();
    for (n, (palindrome, _, _)) in (1..).zip(FULL) {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS
            .into_iter()
            .chain([("pruned", pruned as Solution), ("eleven", eleven)])
        {
            if name == "all_pairs" && n > 4 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            assert_eq!(i64::from(solve(n)), palindrome % 1337, "{name}, {n}");
            let ns = measure(solve, n);
            println!("n={n}  {name:<18} {ns:>15.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"digits\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
