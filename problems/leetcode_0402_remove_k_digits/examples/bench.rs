//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0402_remove_k_digits --example bench`
//!
//! n je broj cifara (zadatak dozvoljava do 100.000). Rasporedi: `random` su
//! slučajne cifre od 1 do 9 i k = n / 2, `rising` su cifre koje ne opadaju i
//! k = n / 2, `falling` cifre koje ne rastu i k = n / 2, a `single` slučajne
//! cifre i k = 1.
//!
//! `separate` nije rešenje sa stranice: to je isti stek, ali u posebnom nizu,
//! sa `push` i `pop`.

use leetcode_0402_remove_k_digits::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn separate(num: String, k: i32) -> String {
    let digits = num.as_bytes();
    let keep = digits.len() - k as usize;
    let mut left = k;
    let mut stack: Vec<u8> = Vec::with_capacity(digits.len());
    for (i, &d) in digits.iter().enumerate() {
        if left == 0 {
            stack.extend_from_slice(&digits[i..]);
            break;
        }
        while let Some(&top) = stack.last() {
            if left == 0 || top <= d {
                break;
            }
            stack.pop();
            left -= 1;
        }
        stack.push(d);
    }
    stack.truncate(keep);
    let zeros = stack.iter().take_while(|&&d| d == b'0').count();
    stack.drain(..zeros);
    if stack.is_empty() {
        stack.push(b'0');
    }
    String::from_utf8(stack).expect("samo cifre")
}

/// Koliko puta bi se pročitala neka cifra; preko granice se ne meri.
fn too_slow(name: &str, layout: &str, n: usize) -> bool {
    layout != "single" && n > 10_000 && (name == "one_by_one" || name == "smallest_in_window")
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji broj.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let k = if layout == "single" { 1 } else { n / 2 } as i32;
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        let mut num: Vec<u8> = (0..n).map(|_| b'1' + below(9) as u8).collect();
                        match layout {
                            "rising" => num.sort_unstable(),
                            "falling" => num.sort_unstable_by(|a, b| b.cmp(a)),
                            _ => {}
                        }
                        String::from_utf8(num).unwrap()
                    })
                    .collect();
                let start = Instant::now();
                for num in inputs {
                    black_box(solve(black_box(num), black_box(k)));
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
    for layout in ["random", "rising", "falling", "single"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("separate", separate as Solution)])
            {
                if too_slow(name, layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<18} {ns:>13.1} ns");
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
