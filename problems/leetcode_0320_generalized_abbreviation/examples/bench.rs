//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0320_generalized_abbreviation --example bench`
//!
//! n je dužina reči (zadatak dozvoljava do 15). Svaki poziv dobija drugačiju
//! reč. U vreme ulazi i oslobađanje svih skraćenica, jednako za sva rešenja.
//!
//! `to_string` nije rešenje sa stranice: isto vraćanje unazad, ali se broj
//! upisuje preko `to_string`, pa svaki put nastaje i nov `String`.

use leetcode_0320_generalized_abbreviation::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 4, 8, 12, 15];
const ROUNDS: usize = 15;

fn to_string(word: String) -> Vec<String> {
    fn close(text: &mut String, hidden: u8) {
        if hidden > 0 {
            text.push_str(&hidden.to_string());
        }
    }
    fn extend(rest: &str, hidden: u8, text: &mut String, found: &mut Vec<String>) {
        let before = text.len();
        let mut letters = rest.chars();
        let Some(letter) = letters.next() else {
            close(text, hidden);
            found.push(text.clone());
            text.truncate(before);
            return;
        };
        extend(letters.as_str(), hidden + 1, text, found);
        close(text, hidden);
        text.push(letter);
        extend(letters.as_str(), 0, text, found);
        text.truncate(before);
    }
    let mut found = Vec::with_capacity(1 << word.len());
    let mut text = String::with_capacity(word.len());
    extend(&word, 0, &mut text, &mut found);
    found
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut letter = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        char::from(b'a' + ((state >> 20) % 26) as u8)
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        // komad od 100 KB spoji sitne komade oslobođene u prošlom krugu
        drop(black_box(vec![1_u8; 100_000]));
        let words: Vec<String> = (0..batch)
            .map(|_| (0..n).map(|_| letter()).collect())
            .collect();
        let start = Instant::now();
        for word in words {
            black_box(solve(black_box(word)));
        }
        let spent = start.elapsed();
        // serija se prvo povećava, dok ne traje bar 3 ms
        if spent < Duration::from_millis(3) {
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
        for (name, solve) in SOLUTIONS
            .into_iter()
            .chain([("to_string", to_string as Solution)])
        {
            let ns = measure(solve, n);
            println!("n={n:>3}  {name:<14} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"word\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
