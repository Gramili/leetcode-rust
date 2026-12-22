//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0269_alien_dictionary --example bench`
//!
//! n je broj reči, najviše 100. Azbuka je za svaki ulaz nasumična. Oblici:
//! - `short`: reči od 3 do 8 slova;
//! - `long`: reči od 100 slova, slučajne, pa se razlikuju već na početku;
//! - `shared`: reči od 100 slova, a prvih 95 je svima isto;
//! - `broken`: kao `short`, a dve reči su zamenile mesta, pa red ne postoji.

use leetcode_0269_alien_dictionary::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 10, 30, 100];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Vec<String> {
    // Reči se prave i uređuju po običnoj azbuci, pa se slova preimenuju.
    let mut alphabet: Vec<u8> = (b'a'..=b'z').collect();
    for i in (1..26).rev() {
        alphabet.swap(i, random.below(i + 1));
    }
    let mut letters = |len: usize| -> Vec<usize> { (0..len).map(|_| random.below(26)).collect() };
    let start = letters(95);
    let mut words: Vec<Vec<usize>> = (0..n)
        .map(|_| match layout {
            "long" => letters(100),
            "shared" => [start.clone(), letters(5)].concat(),
            _ => {
                let len = 3 + letters(1)[0] % 6;
                letters(len)
            }
        })
        .collect();
    words.sort_unstable();
    if layout == "broken" {
        // Prva i poslednja; srednje dve reči bi često dale moguć red.
        words.swap(0, n - 1);
    }
    let word = |w: &Vec<usize>| w.iter().map(|&i| char::from(alphabet[i])).collect();
    words.iter().map(word).collect()
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik reči, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Vec<String>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for words in batch {
                    black_box(solve(black_box(words)));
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
    for layout in ["short", "long", "shared", "broken"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačije reči, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let inputs: Vec<_> = (0..256).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>4}  {name:<13} {ns:>10.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
