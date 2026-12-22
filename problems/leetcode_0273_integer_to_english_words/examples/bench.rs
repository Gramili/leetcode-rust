//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0273_integer_to_english_words --example bench`
//!
//! n je broj cifara, od 1 do 10. Rasporedi: `random` su nasumični brojevi sa
//! toliko cifara, a `round` jedna cifra pa sve nule, kao 3.000.000.
//!
//! `from_left_grow` nije rešenje sa stranice: to je `groups_from_left` čiji
//! odgovor kreće prazan i raste, umesto da mesto zauzme odjednom.

use leetcode_0273_integer_to_english_words::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
const BATCH: usize = 2_000;

fn from_left_grow(num: i32) -> String {
    #[rustfmt::skip]
    const SMALL: [&str; 20] = [
        "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
        "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
    ];
    #[rustfmt::skip]
    const TENS: [&str; 10] = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy",
        "Eighty", "Ninety",
    ];
    const UNITS: [(usize, &str); 4] = [
        (1_000_000_000, "Billion"),
        (1_000_000, "Million"),
        (1_000, "Thousand"),
        (1, ""),
    ];

    /// Dopiše reč, i razmak ispred nje ako nije prva.
    fn push(out: &mut String, word: &str) {
        if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(word);
    }

    let num = num as usize;
    if num < 20 {
        // jedna reč; samo ovde sme da se pojavi "Zero"
        return SMALL[num].to_string();
    }
    let mut out = String::new();
    for (unit, name) in UNITS {
        // tri cifre koje pripadaju ovoj jedinici
        let group = num / unit % 1000;
        if group == 0 {
            // bez ovoga bi 1.000.000 bilo "One Million Thousand"
            continue;
        }
        if group >= 100 {
            push(&mut out, SMALL[group / 100]);
            push(&mut out, "Hundred");
        }
        let mut low = group % 100;
        if low >= 20 {
            push(&mut out, TENS[low / 10]);
            low %= 10;
        }
        // ostalo je od 1 do 19, jedna reč, ili nula, koja se ne izgovara
        if low > 0 {
            push(&mut out, SMALL[low]);
        }
        if unit > 1 {
            push(&mut out, name);
        }
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji broj;
/// oslobađanje odgovora se ne meri.
fn measure(solve: Solution, layout: &str, digits: u32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let low = 10_i64.pow(digits - 1);
    let high = (low * 10).min(i64::from(i32::MAX) + 1);
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        let random = (state >> 20) as i64;
        let num = match layout {
            "round" => low * (1 + random % (high / low - 1).max(1)),
            _ => low + random % (high - low),
        };
        num as i32
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<i32> = (0..BATCH).map(|_| next()).collect();
                let mut results = Vec::with_capacity(BATCH);
                let start = Instant::now();
                for num in inputs {
                    results.push(solve(black_box(num)));
                }
                spent += start.elapsed();
                calls += BATCH;
                black_box(results);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "round"] {
        let mut rows = Vec::new();
        for n in 1..=10 {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = ("from_left_grow", from_left_grow as Solution);
            for (name, solve) in SOLUTIONS.into_iter().chain([extra]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>2}  {name:<18} {ns:>8.1} ns");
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
