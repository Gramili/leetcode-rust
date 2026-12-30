//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0418_sentence_screen_fitting --example bench`
//!
//! Svaki poziv dobija druge reči i malo drugačiji ekran. Rasporedi:
//! - `square`: 10 reči od 1 do 10 slova, a redova i mesta u redu po n;
//! - `letters`: isto, ali 100 reči od jednog ili dva slova;
//! - `tall`: 100 reči od 1 do 10 slova, n redova od 10 do 60 mesta;
//! - `flat`: 100 reči od 1 do 10 slova, a na ekranu samo jedan ili dva reda
//!   od n mesta.
//!
//! Dva načina nisu rešenja sa stranice: `lazy` je tabela koja se popunjava
//! tek kad red stvarno počne tom rečju, a `table_cycle` je ista ta tabela uz
//! prekid na prvom ponavljanju.

use leetcode_0418_sentence_screen_fitting::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 3_000, 10_000, 20_000];
const ROUNDS: usize = 11;

/// Cele rečenice, sledeća reč: šta uradi red koji počinje rečju `start`.
fn one_row(lengths: &[i32], start: usize, repeats: i32, rest: i32) -> (i32, usize) {
    let (mut finished, mut word, mut free) = (repeats, start, rest);
    while lengths[word] < free {
        free -= lengths[word] + 1;
        word += 1;
        if word == lengths.len() {
            word = 0;
            finished += 1;
        }
    }
    (finished, word)
}

fn lazy(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();
    let whole: i32 = lengths.iter().map(|l| l + 1).sum();
    let (repeats, rest) = ((cols + 1) / whole, (cols + 1) % whole);
    let mut table = vec![None; lengths.len()];
    let (mut total, mut start) = (0, 0);
    for _ in 0..rows {
        let (finished, next) =
            *table[start].get_or_insert_with(|| one_row(&lengths, start, repeats, rest));
        total += finished;
        start = next;
    }
    total
}

fn table_cycle(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();
    let whole: i32 = lengths.iter().map(|l| l + 1).sum();
    let (repeats, rest) = ((cols + 1) / whole, (cols + 1) % whole);
    let mut seen = vec![None; lengths.len()];
    let mut totals = vec![0];
    let (mut total, mut start) = (0, 0);
    for row in 0..rows as usize {
        if let Some(first) = seen[start] {
            let (period, left) = (row - first, rows as usize - row);
            return total
                + (left / period) as i32 * (total - totals[first])
                + totals[first + left % period]
                - totals[first];
        }
        seen[start] = Some(row);
        let (finished, next) = one_row(&lengths, start, repeats, rest);
        total += finished;
        totals.push(total);
        start = next;
    }
    total
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

type Input = (Vec<String>, i32, i32);

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Input {
    let (count, longest) = match layout {
        "square" => (10, 10),
        "letters" => (100, 2),
        _ => (100, 10),
    };
    let words = (0..count).map(|_| "x".repeat(1 + below(longest))).collect();
    let near = [(); 2].map(|_| (n - below(n / 10)) as i32);
    let (rows, cols) = match layout {
        "tall" => (near[0], 10 + below(51) as i32),
        "flat" => (1 + below(2) as i32, near[1]),
        _ => (near[0], near[1]),
    };
    (words, rows, cols)
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut below = random();
    let slow = n >= 3_000;
    let (rounds, batch) = if slow { (5, 2) } else { (ROUNDS, 16) };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Input> = (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for (words, rows, cols) in inputs {
                    black_box(solve(black_box(words), rows, cols));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("lazy", lazy), ("table_cycle", table_cycle)];
    // Najveći ekrani: u testu, bez optimizacije, doslovno ispisivanje traje
    // predugo, pa se slaganje proverava ovde.
    let mut below = random();
    for layout in ["square", "letters", "tall", "flat"] {
        for n in [10, 100, 1_000, 20_000] {
            let (words, rows, cols) = input(layout, n, &mut below);
            let expected = SOLUTIONS[0].1(words.clone(), rows, cols);
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                assert_eq!(solve(words.clone(), rows, cols), expected, "{name}");
            }
        }
    }
    for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
        let one = vec!["a".to_string()];
        assert_eq!(solve(one, 20_000, 20_000), 200_000_000, "{name}");
    }

    let mut sections = Vec::new();
    for layout in ["square", "letters", "tall", "flat"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>12.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
