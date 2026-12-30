//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0412_fizz_buzz --example bench`
//!
//! n je najveći broj (zadatak dozvoljava do 10.000). Svaki poziv dobija
//! nešto drugačije n, do 10 % manje. Vreme je pravljenje celog odgovora i
//! njegovo oslobađanje.
//!
//! Tri načina nisu rešenja sa stranice, nego mere od čega se vreme sastoji:
//! `decide` donosi istu odluku kao `remainders`, ali upisuje samo gotovu reč
//! ili prazan tekst, bez ijednog String-a; `borrowed` pravi String samo za
//! brojeve, a reči pozajmljuje (`Cow`); `one_text` sve ispiše u jedan String.

use leetcode_0412_fizz_buzz::SOLUTIONS;
use std::borrow::Cow;
use std::fmt::Write;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 15, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn word(i: i32) -> &'static str {
    match (i % 3, i % 5) {
        (0, 0) => "FizzBuzz",
        (0, _) => "Fizz",
        (_, 0) => "Buzz",
        _ => "",
    }
}

fn decide(n: i32) -> Vec<&'static str> {
    (1..=n).map(word).collect()
}

fn borrowed(n: i32) -> Vec<Cow<'static, str>> {
    (1..=n)
        .map(|i| match word(i) {
            "" => i.to_string().into(),
            text => text.into(),
        })
        .collect()
}

fn one_text(n: i32) -> String {
    let mut out = String::with_capacity(n as usize * 6);
    for i in 1..=n {
        match word(i) {
            "" => write!(out, "{i}").unwrap(),
            text => out.push_str(text),
        }
        out.push('\n');
    }
    out
}

/// Jedan krug merenja, u nanosekundama po pozivu.
fn sample<T>(solve: impl Fn(i32) -> T, inputs: &[i32]) -> f64 {
    let (mut spent, mut calls) = (Duration::ZERO, 0);
    while spent < Duration::from_millis(5) {
        let start = Instant::now();
        for &n in inputs {
            drop(black_box(solve(black_box(n))));
        }
        spent += start.elapsed();
        calls += inputs.len();
    }
    spent.as_nanos() as f64 / calls as f64
}

/// Svi načini za jedno n. Mere se naizmenično, krug po krug, pa promena
/// takta procesora pogodi sve podjednako.
fn measure(n: usize) -> Vec<(&'static str, f64)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (50_000 / n).clamp(1, 2_000);
    let mut names: Vec<&str> = SOLUTIONS.iter().map(|s| s.0).collect();
    names.extend(["decide", "borrowed", "one_text"]);
    let mut samples = vec![Vec::new(); names.len()];
    for _ in 0..ROUNDS {
        let inputs: Vec<i32> = (0..batch).map(|_| (n - below(n / 10 + 1)) as i32).collect();
        let mut all: Vec<f64> = SOLUTIONS.iter().map(|s| sample(s.1, &inputs)).collect();
        all.push(sample(decide, &inputs));
        all.push(sample(borrowed, &inputs));
        all.push(sample(one_text, &inputs));
        for (list, ns) in samples.iter_mut().zip(all) {
            list.push(ns);
        }
    }
    let median = |mut list: Vec<f64>| {
        list.sort_by(f64::total_cmp);
        list[ROUNDS / 2]
    };
    names
        .into_iter()
        .zip(samples.into_iter().map(median))
        .collect()
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["all"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, ns) in measure(n) {
                println!("{layout:<5} n={n:>6}  {name:<11} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da premeštanje projekta ne smeta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
