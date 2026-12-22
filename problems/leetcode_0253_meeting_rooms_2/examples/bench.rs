//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0253_meeting_rooms_2 --example bench`
//!
//! n je broj sastanaka (zadatak dozvoljava do 10.000). Rasporedi:
//! - `few`: kratki u odnosu na osu do 1.000.000, pa ih malo traje odjednom;
//! - `many`: dugi, u proseku četvrtina traje odjednom;
//! - `day`: počeci i krajevi su minuti jednog dana, od 0 do 1.440.
//!
//! `events` nije rešenje sa stranice: početak i kraj su događaji u jednom
//! nizu, koji se uređuje ceo.

use leetcode_0253_meeting_rooms_2::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const LAYOUTS: [&str; 3] = ["few", "many", "day"];
const ROUNDS: usize = 15;
const EXTRA: [(&str, Solution); 1] = [("events", events)];

fn events(intervals: Vec<Vec<i32>>) -> i32 {
    let ends = |m: &Vec<i32>| [(m[0], 1), (m[1], -1)];
    let mut events: Vec<(i32, i32)> = intervals.iter().flat_map(ends).collect();
    // Na istom mestu -1 dolazi pre 1, pa dodir ne traži drugu sobu.
    events.sort_unstable();
    let (mut running, mut rooms) = (0, 0);
    for (_, change) in events {
        running += change;
        rooms = rooms.max(running);
    }
    rooms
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
    let (axis, longest) = match layout {
        "few" => (1_000_000, 3_000_000 / n),
        "many" => (1_000_000, 1_000_000),
        _ => (1_440, 120),
    };
    (0..n)
        .map(|_| {
            let start = random.below(axis);
            let end = (start + 1 + random.below(longest)).min(axis);
            vec![start as i32, end as i32]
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
