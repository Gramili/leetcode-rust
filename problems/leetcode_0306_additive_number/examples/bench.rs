//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0306_additive_number --example bench`
//!
//! n je broj cifara (zadatak dozvoljava do 35). Rasporedi:
//! - `random`: slučajne cifre, odgovor je skoro uvek „ne“;
//! - `yes`: ispravan niz sa slučajna prva dva broja;
//! - `broken`: takav niz, a poslednja cifra je promenjena, pa se greška
//!   vidi tek na kraju;
//! - `binary`: slučajne nule i jedinice, pa se pogrešan zbir duže slaže.
//!
//! `add_u64` nije rešenje sa stranice: to je `text_addition` koji sabira u
//! u64, a zbir pretvara u tekst.

use leetcode_0306_additive_number::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 10, 15, 25, 35];
const ROUNDS: usize = 15;

fn add_u64(num: String) -> bool {
    let n = num.len();
    for i in 1..=n / 2 {
        for j in 1..n - i {
            if i + j + i.max(j) > n {
                break;
            }
            let (a, b, mut rest) = (&num[..i], &num[i..i + j], &num[i + j..]);
            if (i > 1 && a.starts_with('0')) || (j > 1 && b.starts_with('0')) {
                break;
            }
            let (mut a, mut b): (u64, u64) = (a.parse().unwrap(), b.parse().unwrap());
            loop {
                (a, b) = (b, a + b);
                let Some(tail) = rest.strip_prefix(&b.to_string()) else {
                    break;
                };
                if tail.is_empty() {
                    return true;
                }
                rest = tail;
            }
        }
    }
    false
}

/// Ispravan niz od tačno n cifara: probaju se slučajna prva dva broja.
fn sequence(n: usize, below: &mut impl FnMut(u64) -> u64) -> String {
    loop {
        let digits = (n as u64 / 2).clamp(1, 17);
        let (i, j) = (1 + below(digits) as u32, 1 + below(digits) as u32);
        let (mut a, mut b) = (below(10_u64.pow(i)), below(10_u64.pow(j)));
        let mut text = format!("{a}{b}");
        while text.len() < n {
            (a, b) = (b, a + b);
            text += &b.to_string();
            if text.len() == n {
                return text;
            }
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 6) % limit
    };
    let batch = 1_000;
    let inputs: Vec<String> = (0..batch)
        .map(|_| match layout {
            "random" | "binary" => {
                let kinds = if layout == "binary" { 2 } else { 10 };
                (0..n)
                    .map(|_| char::from(b'0' + below(kinds) as u8))
                    .collect()
            }
            "yes" => sequence(n, &mut below),
            _ => {
                let mut num = sequence(n, &mut below);
                let last = num.pop().expect("n je bar 3") as u8 - b'0';
                num.push(char::from(b'0' + (last + 1 + below(9) as u8) % 10));
                num
            }
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let copies = inputs.clone();
                let start = Instant::now();
                for num in copies {
                    black_box(solve(black_box(num)));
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
    for layout in ["random", "yes", "broken", "binary"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("add_u64", add_u64 as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<16} {ns:>11.1} ns");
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
