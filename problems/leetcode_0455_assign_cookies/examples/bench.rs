//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0455_assign_cookies --example bench`
//!
//! n je broj dece (zadatak dozvoljava do 30.000). Rasporedi:
//! - `random`: kolača je koliko i dece, a vrednosti su iz celog opsega;
//! - `sorted`: isto, ali su oba spiska već uređena;
//! - `few`: kolača je samo četiri, bez obzira na broj dece.

use leetcode_0455_assign_cookies::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 30_000];
const LAYOUTS: [&str; 3] = ["random", "sorted", "few"];
const ROUNDS: usize = 11;

/// Kvadratno rešenje bi preko ovoga trajalo predugo, osim uz malo kolača.
fn too_slow(name: &str, layout: &str, n: usize) -> bool {
    name == "each_cookie" && layout != "few" && n > 10_000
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

fn cookies(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let mut list = |len| -> Vec<i32> {
        let mut list: Vec<i32> = (0..len)
            .map(|_| 1 + random.below(i32::MAX as usize) as i32)
            .collect();
        if layout == "sorted" {
            list.sort_unstable();
        }
        list
    };
    (list(n), list(if layout == "few" { 4 } else { n }))
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge brojeve.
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
                let inputs: Vec<(Vec<i32>, Vec<i32>)> =
                    (0..size).map(|_| cookies(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (g, s) in inputs {
                    black_box(solve(black_box(g), black_box(s)));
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
    let (g, s) = cookies(layout, n, &mut Random(77));
    let want = SOLUTIONS[2].1(g.clone(), s.clone());
    for (name, solve) in SOLUTIONS {
        if !too_slow(name, layout, n) {
            assert!(solve(g.clone(), s.clone()) == want, "{name}, {layout}, {n}");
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
                if too_slow(name, layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let rounds = if name == SOLUTIONS[0].0 && n >= 10_000 {
                    3
                } else {
                    ROUNDS
                };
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
