//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0436_find_right_interval --example bench`
//!
//! n je broj intervala (zadatak dozvoljava do 20.000). Rasporedi:
//! - `wide`: počeci su svuda od −1.000.000 do 1.000.000;
//! - `tight`: počeci su iz raspona od 4 · n vrednosti, dakle gusti;
//! - `sorted`: kao `wide`, ali su intervali već uređeni po početku.
//!
//! Dužine su do četvrtine raspona, pa većina intervala ima odgovor.

use leetcode_0436_find_right_interval::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 20_000];
const LAYOUTS: [&str; 3] = ["wide", "tight", "sorted"];
const ROUNDS: usize = 11;
/// Gruba sila bi na 20.000 trajala sekundama po pozivu.
const LARGEST_SLOW: usize = 10_000;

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

fn intervals(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let span = if layout == "tight" { 4 * n } else { 2_000_000 };
    // Osa se deli na n jednakih delova, i u svakom počinje tačno jedan: tako
    // su počeci različiti, a i dalje slučajni.
    let part = span / n;
    let mut spans: Vec<[i32; 2]> = (0..n)
        .map(|i| {
            let start = i * part + random.below(part);
            let end = (start + random.below(span / 4)).min(span);
            [start as i32 - 1_000_000, end as i32 - 1_000_000]
        })
        .collect();
    if layout != "sorted" {
        for i in (1..n).rev() {
            spans.swap(i, random.below(i + 1));
        }
    }
    // Tek sada se zauzima memorija, pa redosled u njoj prati redosled na
    // spisku. Inače bi izmešan ulaz bio razbacan, i zato sporiji.
    spans.iter().map(|span| span.to_vec()).collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge intervale.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(4) && tries < 25 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let inputs: Vec<Vec<Vec<i32>>> = (0..size)
                    .map(|_| intervals(layout, n, &mut random))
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
    samples[rounds / 2]
}

/// Pre merenja se sva rešenja slože na istom ulazu.
fn agree(layout: &str, n: usize) {
    let input = intervals(layout, n, &mut Random(77));
    let want = SOLUTIONS[1].1(input.clone());
    for (name, solve) in SOLUTIONS {
        if name != SOLUTIONS[0].0 || n <= LARGEST_SLOW {
            assert!(solve(input.clone()) == want, "{name}, {layout}, {n}");
        }
    }
}

fn main() {
    // Pomoćni procesi samo mere; provera bi im razbacala memoriju.
    let first_process = std::env::var("BENCH_ONLY").is_err();
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            if first_process {
                agree(layout, n);
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let slow = name == SOLUTIONS[0].0;
                if slow && n > LARGEST_SLOW {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let rounds = if slow && n >= 10_000 { 3 } else { ROUNDS };
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n, rounds));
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
