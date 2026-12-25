//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0301_remove_invalid_parentheses --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 25). Rasporedi:
//! - `random`: do 20 zagrada slučajnog smera, a za n = 25 još pet slova;
//! - `few`: ispravan tekst u koji su ubačene dve zagrade viška;
//! - `most`: uvek isti tekst, sa najviše odgovora među svim tekstovima od
//!   n zagrada (našao ga je test `most_answers`); za n = 25 još pet slova.

use leetcode_0301_remove_invalid_parentheses::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 10, 15, 20, 25];
const ROUNDS: usize = 15;

fn text(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> String {
    let pairs = n.min(20);
    let mut s: Vec<char> = match layout {
        "random" => (0..pairs).map(|_| ['(', ')'][below(2)]).collect(),
        "few" => {
            // Ispravan deo: svaka nova zagrada ostavlja dovoljno mesta za
            // zatvaranje. Neparan broj mesta popunjava jedno slovo.
            let inside = (pairs - 2) / 2 * 2;
            let mut open = 0;
            let mut s: Vec<char> = (0..inside)
                .map(|i| {
                    let up = open == 0 || (open < inside - i && below(2) == 0);
                    if up {
                        open += 1;
                        '('
                    } else {
                        open -= 1;
                        ')'
                    }
                })
                .collect();
            for _ in 0..2 {
                s.insert(below(s.len() + 1), ['(', ')'][below(2)]);
            }
            s.resize(pairs, 'x');
            s
        }
        _ => {
            let s = match pairs {
                5 => "(()()",
                10 => "(()(()()()",
                15 => "((()(()(()(()()",
                _ => "((()(()(()(()(()()()",
            };
            s.chars().collect()
        }
    };
    while s.len() < n {
        s.insert(below(s.len() + 1), char::from(b'a' + below(26) as u8));
    }
    s.into_iter().collect()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje odgovora se ne meri.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = if layout == "most" { 4 } else { 300 };
    let inputs: Vec<String> = (0..batch).map(|_| text(layout, n, &mut below)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let copies = inputs.clone();
                let mut answers = Vec::with_capacity(batch);
                let start = Instant::now();
                for s in copies {
                    answers.push(solve(black_box(s)));
                }
                spent += start.elapsed();
                black_box(answers);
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
    for layout in ["random", "few", "most"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>13.1} ns");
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
