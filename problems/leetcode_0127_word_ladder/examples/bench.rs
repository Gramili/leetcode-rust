//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0127_word_ladder --example bench`
//!
//! Tri rasporeda ulaza; n je broj reči u rečniku:
//! - `dense`: reči od 5 slova iz azbuke od 6, pa svaka ima mnogo suseda;
//! - `sparse`: reči od 10 slova iz cele azbuke, susedi su retki;
//! - `none`: kao `dense`, ali cilj nema nijednog suseda, pa puta nema.
//!
//! U prva dva rasporeda je uvek podmetnut put od početka do cilja.

use leetcode_0127_word_ladder::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 5_000];
const ROUNDS: usize = 11;
/// Različitih ulaza po veličini: isti ulaz bi procesor naučio napamet.
const VARIANTS: usize = 8;

struct Rng(u64);
impl Rng {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
    fn word(&mut self, len: usize, letters: usize) -> Vec<u8> {
        (0..len).map(|_| b'a' + self.below(letters) as u8).collect()
    }
}

type Input = (String, String, Vec<String>);

fn input(layout: &str, n: usize, seed: u64) -> Input {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D ^ seed.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    let (len, letters) = if layout == "sparse" { (10, 26) } else { (5, 6) };
    let begin = rng.word(len, letters);
    let near = |a: &[u8], b: &[u8]| a.iter().zip(b).filter(|(x, y)| x != y).count() == 1;
    let mut end = rng.word(len, letters);
    // Kod `none` ni početna reč ne sme da bude sused cilja.
    while end == begin || (layout == "none" && near(&begin, &end)) {
        end = rng.word(len, letters);
    }
    let mut words: Vec<Vec<u8>> = Vec::new();
    let mut set = HashSet::new();
    if layout != "none" {
        // Put: mesta na kojima se razlikuju menjaju se slučajnim redom.
        let mut spots: Vec<usize> = (0..len).filter(|&i| begin[i] != end[i]).collect();
        let mut w = begin.clone();
        while !spots.is_empty() && words.len() < n {
            let k = spots.swap_remove(rng.below(spots.len()));
            w[k] = end[k];
            if set.insert(w.clone()) {
                words.push(w.clone());
            }
        }
        // Za malo n put nije ceo, pa se cilj dodaje izričito.
        if set.insert(end.clone()) {
            words.pop();
            words.push(end.clone());
        }
    } else {
        set.insert(end.clone());
        words.push(end.clone());
    }
    while words.len() < n {
        let w = rng.word(len, letters);
        // Kod `none` nijedna reč ne sme da bude sused cilja.
        if (layout == "none" && near(&w, &end)) || !set.insert(w.clone()) {
            continue;
        }
        words.push(w);
    }
    // Slučajan redosled, da podmetnuti put ne bude na početku.
    for i in (1..words.len()).rev() {
        words.swap(i, rng.below(i + 1));
    }
    let s = |w: Vec<u8>| String::from_utf8(w).unwrap();
    (s(begin), s(end), words.into_iter().map(s).collect())
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) {
                let batch: Vec<Input> = inputs.to_vec();
                calls += batch.len() as u32;
                let start = Instant::now();
                for (b, e, w) in batch {
                    black_box(solve(black_box(b), black_box(e), black_box(w)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["dense", "sparse", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs: Vec<Input> = (0..VARIANTS as u64)
                .map(|s| input(layout, n, s + n as u64))
                .collect();
            // Svi moraju da se slože pre merenja.
            let answers: Vec<i32> = inputs
                .iter()
                .map(|i| SOLUTIONS[0].1(i.0.clone(), i.1.clone(), i.2.clone()))
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                for (i, a) in inputs.iter().zip(&answers) {
                    assert_eq!(solve(i.0.clone(), i.1.clone(), i.2.clone()), *a, "{name}");
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<6} n={n:>5}  {name:<17} {ns:>13.1} ns   odgovori {answers:?}");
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
