//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0087_scramble_string --example bench`
//!
//! Na osi je dužina teksta; zadatak dozvoljava do 30. Tri rasporeda:
//! - `scrambled`: drugi tekst je nastao po pravilima, odgovor je „da“;
//! - `shuffled`: ista slova u nasumičnom redosledu, odgovor je kako kad;
//! - `blocks`: u svakom bloku od četiri slova redosled je 2, 4, 1, 3. Za
//!   različita slova je to nemoguće, ali slova se ponavljaju, pa provera
//!   slova prolazi mnogo češće nego što podela uspeva. Ovde je azbuka od
//!   deset slova: od isprobanih (2, 3, 4, 6, 10, 26) pamćenju je najteža.
//!   Sa šest slova su pamćenje i tabela približno izjednačeni.

use leetcode_0087_scramble_string::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [4, 6, 8, 10, 12, 16, 20, 30];
const ROUNDS: usize = 15;
/// Različitih ulaza po merenju. Na istom ulazu bi procesor grananja naučio
/// napamet, a ovde se ulazi i mnogo razlikuju po težini.
const INPUTS: usize = 512;

struct Rng(u64);

impl Rng {
    fn next(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % limit as u64) as usize
    }

    fn scramble(&mut self, word: &mut [u8]) {
        if word.len() < 2 {
            return;
        }
        let mut k = 1 + self.next(word.len() - 1);
        if self.next(2) == 0 {
            word.rotate_left(k);
            k = word.len() - k;
        }
        let (left, right) = word.split_at_mut(k);
        self.scramble(left);
        self.scramble(right);
    }
}

fn inputs(layout: &str, n: usize) -> Vec<(String, String)> {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D);
    let letters = if layout == "blocks" { 10 } else { 6 };
    (0..INPUTS)
        .map(|_| {
            let a: Vec<u8> = (0..n).map(|_| b'a' + rng.next(letters) as u8).collect();
            let mut b = a.clone();
            match layout {
                "scrambled" => rng.scramble(&mut b),
                "shuffled" => (1..n).rev().for_each(|i| b.swap(i, rng.next(i + 1))),
                _ => {
                    for four in b.chunks_exact_mut(4) {
                        four.copy_from_slice(&[four[1], four[3], four[0], four[2]]);
                    }
                }
            }
            let text = |word| String::from_utf8(word).expect("samo slova");
            (text(a), text(b))
        })
        .collect()
}

/// Prosek po pozivu, medijana po krugovima, u nanosekundama.
fn measure(solve: Solver, inputs: &[(String, String)]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                // Sat se čita oko celog skupa, jer i samo čitanje traje.
                let start = Instant::now();
                for (a, b) in batch {
                    black_box(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["scrambled", "shuffled", "blocks"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Eksponencijalna rešenja se zaustavljaju dok još nisu
                // predugačka; na stranici tu piše da nije mereno.
                let limit = match name {
                    "brute_force" => 10,
                    "letter_balance" => 20,
                    _ => 30,
                };
                if n > limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<10} n={n:>3}  {name:<15} {ns:>12.1} ns");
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
