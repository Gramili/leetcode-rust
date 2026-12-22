//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0252_meeting_rooms --example bench`
//!
//! n je broj sastanaka (zadatak dozvoljava do 10.000). Rasporedi:
//! - `free`: bez preklapanja, izmešani, rasuti do 1.000.000;
//! - `tight`: bez preklapanja, izmešani, a osa je kratka (oko 10 · n);
//! - `ordered`: kao `free`, ali već uređeni po početku;
//! - `clash`: nasumični i dugi, pa se prvi sudar nađe rano.
//!
//! `sort_in_place` nije rešenje sa stranice: to je izabrano, ali uređuje
//! same male nizove iz ulaza umesto parova.

use leetcode_0252_meeting_rooms::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const LAYOUTS: [&str; 4] = ["free", "tight", "ordered", "clash"];
const ROUNDS: usize = 15;
const EXTRA: [(&str, Solution); 1] = [("sort_in_place", sort_in_place)];

fn sort_in_place(mut intervals: Vec<Vec<i32>>) -> bool {
    intervals.sort_unstable_by_key(|m| m[0]);
    intervals.windows(2).all(|pair| pair[0][1] <= pair[1][0])
}

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn meetings(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    if layout == "clash" {
        return (0..n)
            .map(|_| {
                let start = random.below(900_000);
                vec![start as i32, (start + 1 + random.below(100_000)) as i32]
            })
            .collect();
    }
    // Svaki sastanak dobije svoj deo ose i negde u njemu stoji.
    let slot = if layout == "tight" { 10 } else { 1_000_000 / n };
    let mut order: Vec<usize> = (0..n).collect();
    if layout != "ordered" {
        for i in (1..n).rev() {
            order.swap(i, random.below(i + 1));
        }
    }
    order
        .into_iter()
        .map(|i| {
            let from = random.below(slot);
            let to = from + 1 + random.below(slot - from);
            vec![(i * slot + from) as i32, (i * slot + to) as i32]
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge sastanke.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(4) && tries < 25 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let inputs: Vec<Vec<Vec<i32>>> = (0..size)
                    .map(|_| meetings(layout, n, &mut random))
                    .collect();
                let start = Instant::now();
                for input in inputs {
                    black_box(solve(black_box(input)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<18} {ns:>13.1} ns");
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
