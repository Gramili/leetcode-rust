//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0408_valid_word_abbreviation --example bench`
//!
//! n je dužina reči (zadatak dozvoljava do 20), a skraćenica ima najviše
//! deset znakova. Rasporedi:
//! - `mixed`: ispravna, sa nasumičnim izborom sakrivenih slova;
//! - `changed`: ista takva, sa jednim slovom zamenjenim pogrešnim, na
//!   nasumičnom mestu, pa se staje ranije;
//! - `number`: cela reč je jedan broj.
//!
//! `runs` nije rešenje sa stranice: skraćenicu deli na grupe cifara i slova,
//! pa svaka skine svoj deo sa početka reči.

use leetcode_0408_valid_word_abbreviation::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 5, 10, 20];
const ROUNDS: usize = 15;
const LONGEST: usize = 10;

fn runs(word: String, abbr: String) -> bool {
    let mut rest = word.as_bytes();
    for run in abbr
        .as_bytes()
        .chunk_by(|a, b| a.is_ascii_digit() == b.is_ascii_digit())
    {
        let left = if !run[0].is_ascii_digit() {
            rest.strip_prefix(run)
        } else if run[0] == b'0' {
            None
        } else {
            let text = std::str::from_utf8(run).expect("samo cifre");
            // Broj koji ne staje u tip je sigurno veći od svake reči.
            text.parse().ok().and_then(|skip: usize| rest.get(skip..))
        };
        let Some(left) = left else {
            return false;
        };
        rest = left;
    }
    rest.is_empty()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

/// Skraćenica za jedan izbor sakrivenih slova.
fn shorten(word: &str, hide: impl Fn(usize) -> bool) -> String {
    let (mut text, mut run) = (String::new(), 0);
    for (i, c) in word.char_indices() {
        if hide(i) {
            run += 1;
            continue;
        }
        if run > 0 {
            text += &run.to_string();
            run = 0;
        }
        text.push(c);
    }
    if run > 0 {
        text += &run.to_string();
    }
    text
}

/// Reč i skraćenica koja staje u granicu zadatka.
fn input(layout: &str, n: usize, random: &mut Random) -> (String, String) {
    let word: String = (0..n)
        .map(|_| char::from(b'a' + random.below(26) as u8))
        .collect();
    if layout == "number" {
        return (word, n.to_string());
    }
    loop {
        // Bar jedno slovo ostaje, da bi imalo šta da se pokvari.
        let (mask, keep) = (random.below(1 << n), random.below(n));
        let mut abbr = shorten(&word, |i| i != keep && mask >> i & 1 == 1);
        if abbr.len() > LONGEST {
            continue;
        }
        if layout == "changed" {
            let letters: Vec<usize> = (0..abbr.len())
                .filter(|&i| abbr.as_bytes()[i].is_ascii_lowercase())
                .collect();
            let i = letters[random.below(letters.len())];
            let old = abbr.as_bytes()[i] - b'a';
            let wrong = b'a' + (old + 1 + random.below(25) as u8) % 26;
            abbr.replace_range(i..=i, &char::from(wrong).to_string());
        }
        return (word, abbr);
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz, a
/// u vreme ulazi i oslobađanje oba teksta.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    const BATCH: usize = 4_000;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..BATCH).map(|_| input(layout, n, &mut random)).collect();
                let mut good = 0;
                let start = Instant::now();
                for (word, abbr) in inputs {
                    good += usize::from(solve(black_box(word), black_box(abbr)));
                }
                spent += start.elapsed();
                calls += BATCH;
                assert_eq!(good, if layout == "changed" { 0 } else { BATCH });
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "changed", "number"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("runs", runs as Solution)]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>3}  {name:<13} {ns:>9.1} ns");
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
