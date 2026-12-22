//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0271_encode_decode_strings --example bench`
//!
//! n je broj tekstova (zadatak dozvoljava do 200). Meri se ceo put,
//! `encode` pa `decode`. Rasporedi:
//! - `long`: tekstovi od 0 do 200 slova;
//! - `short`: tekstovi od 0 do 8 slova, pa je oznaka duga koliko i tekst;
//! - `slash`: kao `long`, ali je svaki znak kosa crta, pa se svaki udvaja.
//!
//! Još dva načina nisu rešenja sa stranice: `escaping_blocks` je znak za
//! izuzetak koji komade između dve crte kopira odjednom, a `fixed_width` je
//! dužina ispred, uvek kao tri cifre, bez tarabe.

use leetcode_0271_encode_decode_strings::{Decode, Encode, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [1, 10, 100, 200];
const ROUNDS: usize = 15;

fn blocks_encode(strs: Vec<String>) -> String {
    let mut out = String::new();
    for text in &strs {
        let mut parts = text.split('/');
        out.push_str(parts.next().unwrap());
        for part in parts {
            out.push_str("//");
            out.push_str(part);
        }
        out.push_str("/;");
    }
    out
}

fn blocks_decode(s: String) -> Vec<String> {
    let mut out = Vec::new();
    let mut text = String::new();
    let mut rest = s.as_str();
    while let Some(at) = rest.find('/') {
        text.push_str(&rest[..at]);
        if rest.as_bytes()[at + 1] == b'/' {
            text.push('/');
        } else {
            out.push(std::mem::take(&mut text));
        }
        rest = &rest[at + 2..];
    }
    out
}

fn fixed_encode(strs: Vec<String>) -> String {
    let mut out = String::with_capacity(strs.iter().map(|s| s.len() + 3).sum());
    for text in &strs {
        let n = text.len();
        for digit in [n / 100, n / 10 % 10, n % 10] {
            out.push(char::from(b'0' + digit as u8));
        }
        out.push_str(text);
    }
    out
}

fn fixed_decode(s: String) -> Vec<String> {
    let mut out = Vec::new();
    let mut rest = s.as_str();
    while !rest.is_empty() {
        let (digits, tail) = rest.split_at(3);
        let (text, next) = tail.split_at(digits.parse().unwrap());
        out.push(text.to_string());
        rest = next;
    }
    out
}

/// Medijana jednog para `encode` i `decode`, u nanosekundama. Svaki poziv
/// ima drugačije tekstove. Oslobađanje odgovora se ne meri.
fn measure(encode: Encode, decode: Decode, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let longest = if layout == "short" { 8 } else { 200 };
    let batch = 400 / n;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<String>> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|_| {
                                (0..below(longest + 1))
                                    .map(|_| match layout {
                                        "slash" => '/',
                                        _ => char::from(b'a' + below(26) as u8),
                                    })
                                    .collect()
                            })
                            .collect()
                    })
                    .collect();
                let mut results = Vec::with_capacity(batch);
                let start = Instant::now();
                for strs in inputs {
                    results.push(decode(black_box(encode(black_box(strs)))));
                }
                spent += start.elapsed();
                calls += batch;
                black_box(results);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Encode, Decode); 2] = [
        ("escaping_blocks", blocks_encode, blocks_decode),
        ("fixed_width", fixed_encode, fixed_decode),
    ];
    let mut sections = Vec::new();
    for layout in ["long", "short", "slash"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, encode, decode) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(encode, decode, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<18} {ns:>10.1} ns");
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
