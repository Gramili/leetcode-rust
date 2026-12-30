//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0466_count_the_repetitions --example bench`
//!
//! n je n1, broj kopija reči s1. Svaki poziv dobija druge reči. Rasporedi:
//! - `cycle`: s1 je isto slovo 90 do 99 puta, a s2 jednom više. Mesto u s2 se
//!   ne ponovi dok se ne obiđu sva, a svako slovo se uzima;
//! - `tail`: s2 je isto slovo 90 do 99 puta i još jedno drugo, a s1 ta dva
//!   slova kao `aba` i slova do dužine 100 koja nikad ne trebaju. Pola mesta u
//!   s2 se obiđe pre nego što krug uopšte počne;
//! - `few`: obe reči od po 100 slučajnih slova iz a, b, c, d;
//! - `many`: isto, ali iz cele azbuke, i s1 sadrži svih 26 slova;
//! - `short`: obe reči od 1 do 6 slova iz a, b, c.
//!
//! `copy_table` nije rešenje sa stranice: za svako mesto u s2 zapamti šta
//! uradi jedna kopija, pa pročita tabelu n1 puta.

use leetcode_0466_count_the_repetitions::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 5] = ["cycle", "tail", "few", "many", "short"];
const ROUNDS: usize = 11;

fn copy_table(s1: String, n1: i32, s2: String, n2: i32) -> i32 {
    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());
    let mut table = vec![None; s2.len()];
    let (mut place, mut words) = (0, 0);
    for _ in 0..n1 {
        let (next, done) = *table[place].get_or_insert_with(|| {
            let (mut place, mut done) = (place, 0);
            for &letter in s1 {
                if letter == s2[place] {
                    place += 1;
                    if place == s2.len() {
                        place = 0;
                        done += 1;
                    }
                }
            }
            (place, done)
        });
        place = next;
        words += done;
    }
    words / n2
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

type Input = (String, i32, String, i32);

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Input {
    let mut word = |len: usize, letters: usize| -> Vec<u8> {
        (0..len).map(|_| b'a' + below(letters) as u8).collect()
    };
    let (s1, s2) = match layout {
        "cycle" => {
            let x = word(1, 26)[0];
            let len = 90 + usize::from(word(1, 10)[0] - b'a');
            (vec![x; len], vec![x; len + 1])
        }
        "tail" => {
            let (x, z) = (word(1, 12)[0], word(1, 12)[0] + 13);
            let len = 90 + usize::from(word(1, 10)[0] - b'a');
            let mut s2 = vec![x; len];
            s2.push(x + 1);
            let mut s1 = vec![z; 100];
            s1[..3].copy_from_slice(&[x, x + 1, x]);
            (s1, s2)
        }
        "few" => (word(100, 4), word(100, 4)),
        "many" => {
            let mut s1 = word(100, 26);
            for x in b'a'..=b'z' {
                s1[usize::from(x - b'a') * 3] = x;
            }
            (s1, word(100, 26))
        }
        _ => {
            let (a, b) = (word(1, 6)[0] - b'a', word(1, 6)[0] - b'a');
            (word(1 + usize::from(a), 3), word(1 + usize::from(b), 3))
        }
    };
    let text = |w| String::from_utf8(w).unwrap();
    (text(s1), n as i32, text(s2), 1 + below(5) as i32)
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let mut below = random();
    let (rounds, batch) = if slow { (3, 2) } else { (ROUNDS, 32) };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Input> = (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for (s1, n1, s2, n2) in inputs {
                    black_box(solve(black_box(s1), n1, black_box(s2), n2));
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
    let all = || {
        SOLUTIONS
            .into_iter()
            .chain([("copy_table", copy_table as Solution)])
    };
    // Najveći n1 je u testu, bez optimizacije, predug za prolaz slovo po
    // slovo, pa se slaganje proverava ovde.
    let mut below = random();
    for layout in LAYOUTS {
        for n in [1, 100, 10_000, 1_000_000] {
            let (s1, n1, s2, n2) = input(layout, n, &mut below);
            let expected = SOLUTIONS[0].1(s1.clone(), n1, s2.clone(), n2);
            for (name, solve) in all() {
                let got = solve(s1.clone(), n1, s2.clone(), n2);
                assert_eq!(got, expected, "{name}: {s1} x {n1}, {s2} x {n2}");
            }
        }
    }

    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in all() {
                let slow = n >= 100_000 && matches!(name, "letter_by_letter" | "copy_table");
                let ns = measure(solve, layout, n, slow);
                println!("{layout:<6} n={n:>7}  {name:<17} {ns:>12.0} ns");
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
