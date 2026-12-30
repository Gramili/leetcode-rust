//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0343_integer_break --example bench`
//!
//! Vreme je za jedan broj, a n je najveći broj koji se javlja. Rasporedi:
//! - `near`: slučajan broj od n - 5 do n (najmanje 2);
//! - `mixed`: slučajan broj od 2 do n.
//!
//! Još tri načina nisu rešenja sa stranice: `one_by_one` množi trojku po
//! trojku u petlji, `short_table` je tabela koja proba samo delove 2 i 3, a
//! `ready` čita gotov odgovor iz tabele izračunate pri prevođenju.

use leetcode_0343_integer_break::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [4, 10, 20, 30, 40, 58];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 20_000;

fn one_by_one(n: i32) -> i32 {
    if n <= 3 {
        return n - 1;
    }
    let (mut rest, mut product) = (n, 1);
    while rest > 4 {
        product *= 3;
        rest -= 3;
    }
    product * rest
}

fn short_table(n: i32) -> i32 {
    let n = n as usize;
    let mut best = vec![0, 0, 1, 2, 4, 6, 9];
    for i in 7..=n {
        best.push((2 * best[i - 2]).max(3 * best[i - 3]));
    }
    best[n]
}

const READY: [i32; 59] = {
    let mut table = [0; 59];
    (table[2], table[3], table[4]) = (1, 2, 4);
    (table[5], table[6]) = (6, 9);
    let mut i = 7;
    while i < table.len() {
        table[i] = 3 * table[i - 3];
        i += 1;
    }
    table
};

fn ready(n: i32) -> i32 {
    READY[n as usize]
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: i32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac: `none`
/// je nula, ali prevodilac to ne zna, pa procesor mora da sačeka odgovor.
fn measure(solve: Solution, layout: &str, n: i32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let none = black_box(0);
    let low = if layout == "near" { (n - 5).max(2) } else { 2 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let nums: Vec<i32> = (0..WORK).map(|_| low + random.below(n - low + 1)).collect();
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &x in &nums {
                    last = solve(x ^ (last & none));
                }
                black_box(last);
                spent += start.elapsed();
                calls += WORK;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 3] = [
        ("one_by_one", one_by_one),
        ("short_table", short_table),
        ("ready", ready),
    ];
    for (name, solve) in extra {
        for n in 2..=58 {
            assert_eq!(solve(n), SOLUTIONS[2].1(n), "{name}: {n}");
        }
    }
    let mut groups = Vec::new();
    for layout in ["near", "mixed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<11} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
