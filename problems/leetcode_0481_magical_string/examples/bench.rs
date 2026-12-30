//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0481_magical_string --example bench`
//!
//! n je broj traženih cifara, a zadatak dozvoljava do 100.000. Tekst je uvek
//! isti, pa ulaz nema raspored. Svaki poziv dobija drugo n, od 0,9 n do n.
//!
//! Još dva načina nisu rešenja sa stranice: `queue` čuva samo nepročitane
//! cifre u redu (`VecDeque`), a `front` u nizu samo cifre koje će se čitati.

use leetcode_0481_magical_string::{SOLUTIONS, Solution};
use std::collections::VecDeque;
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 7] = [10, 30, 100, 1_000, 10_000, 30_000, 100_000];
const ROUNDS: usize = 25;

fn queue(n: i32) -> i32 {
    let mut unread = VecDeque::from([2_u8]);
    let (mut written, mut ones, mut digit) = (3, 1, 1_u8);
    while written < n {
        let length = unread.pop_front().unwrap();
        unread.push_back(digit);
        if length == 2 {
            unread.push_back(digit);
        }
        written += i32::from(length);
        ones += i32::from(length) * i32::from(digit & 1);
        digit = 3 - digit;
    }
    if n < 3 {
        return 1;
    }
    ones - i32::from(written > n && digit == 2)
}

fn front(n: i32) -> i32 {
    let mut text = vec![1_u8, 2, 2];
    // čita se oko dve trećine; malo preko toga, za svaki slučaj
    let keep = n as usize * 7 / 10 + 16;
    text.resize(keep + 2, 0);
    let (mut read, mut written, mut ones, mut digit) = (2, 3, 1, 1_u8);
    while written < n {
        let length = text[read];
        let at = (written as usize).min(keep);
        text[at] = digit;
        text[at + 1] = digit;
        read += 1;
        written += i32::from(length);
        ones += i32::from(length) * i32::from(digit & 1);
        digit = 3 - digit;
    }
    ones - i32::from(written > n && digit == 2 && n > 3)
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, n: i32) -> f64 {
    let calls = (2_000_000 / n).clamp(20, 20_000);
    let mut samples: Vec<f64> = (0..ROUNDS as i32)
        .map(|round| {
            let start = Instant::now();
            for i in 0..calls {
                let less = (i * 7 + round) % (n / 10 + 1);
                black_box(solve(black_box(n - less)));
            }
            start.elapsed().as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("queue", queue), ("front", front)];
    let mut rows = Vec::new();
    for n in SIZES {
        let expected = SOLUTIONS[0].1(n);
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
            assert_eq!(solve(n), expected, "{name}");
            let ns = measure(solve, n);
            println!("n={n:>7}  {name:<13} {ns:>11.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"text\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
