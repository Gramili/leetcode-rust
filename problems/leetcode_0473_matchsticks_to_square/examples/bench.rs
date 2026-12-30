//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0473_matchsticks_to_square --example bench`
//!
//! `n` je broj štapića, i svaki poziv dobija druge. Rasporedi:
//! - `yes`: četiri strane dužine 100, isečene na n delova, pa izmešane;
//! - `any`: slučajne dužine od 1 do 100, uz zbir deljiv sa 4;
//! - `near`: kvadrata nema, a ulaz je najteži nađen za `backtracking`;
//! - `spread`: kvadrata nema, a ulaz je najteži nađen za `remembered`.
//!
//! Najteži ulazi su nađeni unapred, penjanjem po broju poziva: menja se po
//! jedan ili dva štapića, i zadržava se izmena koja poveća broj poziva. To
//! je donja granica, a ne dokaz da težih nema. Ovde se svaki put pomnože
//! slučajnim brojem i izmešaju, što broj poziva ne menja.
//!
//! Dva načina nisu rešenja sa stranice: `no_memory` je `remembered` bez
//! pamćenja, a `table_first` je `subset_table` u kome praznu stranu uvek
//! počinje prvi slobodan štapić.

use leetcode_0473_matchsticks_to_square::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [6, 9, 12, 15];
const ROUNDS: usize = 11;

const NEAR: [&[i32]; 4] = [
    &[1593, 959, 927, 1563, 1617, 921],
    &[3274, 3310, 3198, 2753, 2889, 2885, 3699, 3261, 3087],
    &[
        18980, 11336, 9971, 10341, 11381, 10437, 10244, 11853, 10904, 11096, 11139, 11450,
    ],
    &[
        156, 154, 152, 155, 149, 150, 158, 151, 165, 149, 176, 160, 300, 153, 308,
    ],
];
const SPREAD: [&[i32]; 4] = [
    &[20, 18, 1, 32, 33, 28],
    &[43, 157, 51, 50, 55, 44, 46, 157, 25],
    &[23, 16, 1, 14, 44, 17, 15, 4, 19, 18, 2, 3],
    &[24, 29, 6, 12, 20, 8, 10, 33, 26, 14, 22, 2, 18, 16, 4],
];

fn no_memory(matchsticks: Vec<i32>) -> bool {
    fn fill(sticks: &[i32], side: i32, used: usize, from: usize, room: i32) -> bool {
        let n = sticks.len();
        if room == 0 {
            if used + 1 == 1 << n {
                return true;
            }
            let first = used.trailing_ones() as usize;
            let room = side - sticks[first];
            return fill(sticks, side, used | 1 << first, first + 1, room);
        }
        let mut last_len = 0;
        for i in from..n {
            let len = sticks[i];
            if used >> i & 1 == 1 || len > room || len == last_len {
                continue;
            }
            if fill(sticks, side, used | 1 << i, i + 1, room - len) {
                return true;
            }
            if len == room {
                break;
            }
            last_len = len;
        }
        false
    }
    let total: i32 = matchsticks.iter().sum();
    let mut sticks = matchsticks;
    sticks.sort_unstable_by(|a, b| b.cmp(a));
    total % 4 == 0 && sticks[0] <= total / 4 && fill(&sticks, total / 4, 0, 0, 0)
}

fn table_first(matchsticks: Vec<i32>) -> bool {
    let total: i32 = matchsticks.iter().sum();
    if total % 4 != 0 {
        return false;
    }
    let side = total / 4;
    let all = (1_usize << matchsticks.len()) - 1;
    let mut built = vec![-1; all + 1];
    built[0] = 0;
    for set in 0..all {
        let done = built[set];
        if done < 0 {
            continue;
        }
        if done == 0 {
            let first = set.trailing_ones() as usize;
            if matchsticks[first] <= side {
                built[set | 1 << first] = matchsticks[first] % side;
            }
            continue;
        }
        for (i, &len) in matchsticks.iter().enumerate() {
            if set >> i & 1 == 0 && done + len <= side {
                built[set | 1 << i] = (done + len) % side;
            }
        }
    }
    built[all] == 0
}

fn input(layout: &str, size: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    let n = SIZES[size];
    let mut sticks: Vec<i32> = match layout {
        "yes" => {
            // krajevi strana, pa rezovi na slučajnim različitim mestima
            let mut cuts = vec![0, 100, 200, 300, 400];
            while cuts.len() <= n {
                let cut = below(400) as i32;
                if !cuts.contains(&cut) {
                    cuts.push(cut);
                }
            }
            cuts.sort_unstable();
            cuts.windows(2).map(|w| w[1] - w[0]).collect()
        }
        "any" => loop {
            let sticks: Vec<i32> = (0..n).map(|_| 1 + below(100) as i32).collect();
            if sticks.iter().sum::<i32>() % 4 == 0 {
                break sticks;
            }
        },
        _ => {
            let base = if layout == "near" { NEAR } else { SPREAD }[size];
            let scale = 1 + below(100) as i32;
            base.iter().map(|len| len * scale).collect()
        }
    };
    for i in (1..n).rev() {
        sticks.swap(i, below(i + 1));
    }
    sticks
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, size: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut batch = 64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| input(layout, size, &mut below))
                    .collect();
                let start = Instant::now();
                for sticks in inputs {
                    black_box(solve(black_box(sticks)));
                }
                let spent = start.elapsed();
                if spent >= Duration::from_millis(10) {
                    break spent.as_nanos() as f64 / batch as f64;
                }
                batch *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("no_memory", no_memory), ("table_first", table_first)];
    let mut sections = Vec::new();
    for layout in ["yes", "any", "near", "spread"] {
        let mut rows = Vec::new();
        for (size, n) in SIZES.into_iter().enumerate() {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, size);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>12.0} ns");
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
