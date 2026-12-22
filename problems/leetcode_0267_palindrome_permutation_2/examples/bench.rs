//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0267_palindrome_permutation_2 --example bench`
//!
//! n je dužina reči (zadatak dozvoljava do 16). Rasporedi: `distinct` ima
//! svako slovo tačno dvaput, `fours` po četiri puta, a `same` je jedno
//! slovo ponovljeno n puta. Slova su izmešana i u svakom pozivu druga.
//! Svaki palindrom je poseban komad memorije, pa svako merenje ide u svom
//! procesu.
//!
//! Još dva načina nisu rešenja sa stranice: `half_set` pravi svih (n/2)!
//! zamena leve polovine, a skup odbacuje ponovljene; `growing` je
//! `next_half` bez unapred zauzetog mesta za spisak.

use leetcode_0267_palindrome_permutation_2::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [2, 4, 6, 8, 10, 12, 14, 16];
const ROUNDS: usize = 15;

fn half_set(s: String) -> Vec<String> {
    fn arrange(half: &mut [u8], from: usize, middle: &[u8], found: &mut HashSet<Vec<u8>>) {
        if from + 1 >= half.len() {
            let mut word = half.to_vec();
            word.extend(middle);
            word.extend(half.iter().rev());
            found.insert(word);
            return;
        }
        for i in from..half.len() {
            half.swap(from, i);
            arrange(half, from + 1, middle, found);
            half.swap(from, i);
        }
    }
    let mut letters = s.into_bytes();
    letters.sort_unstable();
    let (mut half, mut middle) = (Vec::new(), Vec::new());
    for group in letters.chunk_by(|a, b| a == b) {
        half.extend(&group[..group.len() / 2]);
        middle.extend(&group[..group.len() % 2]);
    }
    let mut found = HashSet::new();
    if middle.len() <= 1 {
        arrange(&mut half, 0, &middle, &mut found);
    }
    let text = |word| String::from_utf8(word).expect("samo slova");
    found.into_iter().map(text).collect()
}

fn growing(s: String) -> Vec<String> {
    let n = s.len();
    let half = n / 2;
    let mut word = vec![0; n];

    // Maska iz zadatka 266: bit je 1 dok slovo čeka svoj par.
    let (mut odd, mut placed) = (0_u32, 0);
    for letter in s.bytes() {
        let bit = 1 << (letter - b'a');
        odd ^= bit;
        if odd & bit == 0 {
            word[placed] = letter; // par je potpun: jedno slovo ide levo
            placed += 1;
        }
    }
    match odd.count_ones() {
        0 => {}
        1 => word[half] = b'a' + odd.trailing_zeros() as u8,
        _ => return Vec::new(), // dva slova bi htela isto mesto
    }

    // Uređena leva polovina je njen prvi redosled po abecedi.
    word[..half].sort_unstable();

    let mut found = Vec::new();
    loop {
        // Desna polovina je leva, čitana unazad.
        for i in 0..half {
            word[n - 1 - i] = word[i];
        }
        found.push(String::from_utf8(word.clone()).expect("samo slova"));

        // Sledeći redosled leve polovine, korakom iz zadatka 31.
        let left = &mut word[..half];
        let rise = left.windows(2).rposition(|pair| pair[0] < pair[1]);
        let Some(i) = rise else {
            return found; // polovina ne raste nigde: to je bio poslednji
        };
        let j = left.iter().rposition(|&x| x > left[i]).unwrap();
        left.swap(i, j);
        left[i + 1..].reverse();
    }
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut word = || {
        // slučajna azbuka, da ista slova ne budu uvek ista
        let mut abc: Vec<u8> = (b'a'..=b'z').collect();
        for i in (1..26).rev() {
            abc.swap(i, below(i + 1));
        }
        let every = match layout {
            "distinct" => 2,
            "fours" => 4,
            _ => n,
        };
        let mut s: Vec<u8> = (0..n).map(|i| abc[i / every]).collect();
        for i in (1..n).rev() {
            s.swap(i, below(i + 1));
        }
        String::from_utf8(s).unwrap()
    };
    let input = word();
    let start = Instant::now();
    let words = black_box(solve(black_box(input))).len();
    let batch = if start.elapsed() > Duration::from_micros(500) {
        1
    } else {
        (2_000 / words).clamp(1, 256)
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch).map(|_| word()).collect();
                // spaja sitne oslobođene komade iz prethodnog kruga
                black_box(Vec::<u8>::with_capacity(100_000));
                let mut results = Vec::with_capacity(batch);
                let start = Instant::now();
                for s in inputs {
                    results.push(solve(black_box(s)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += batch as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["distinct", "fours", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let all = SOLUTIONS.into_iter();
            for (name, solve) in all.chain([
                ("half_set", half_set as Solution),
                ("growing", growing as Solution),
            ]) {
                // Za 12 slova u parovima gruba sila ima 7,5 miliona redosleda.
                if name == "filter_all" && n > 10 && layout != "same" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = in_fresh_process(&format!("{layout}-{name}-{n}"), || {
                    measure(black_box(solve), layout, n)
                });
                println!("{layout:<8} n={n:>3}  {name:<10} {ns:>12.1} ns");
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
