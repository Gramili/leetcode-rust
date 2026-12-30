//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0459_repeated_substring_pattern --example bench`
//!
//! Na osi je dužina teksta, do 10.000, koliko zadatak dozvoljava. Dužina
//! 9.240 ima najviše delilaca, 64, i pet prostih. Rasporedi:
//! - `almost`: ista slova, a poslednje drugačije. Svaka proba otkaže tek na
//!   kraju, što je za probe najgore;
//! - `random`: slučajna slova od a do z;
//! - `repeat`: slučajan deo, ponovljen da popuni tekst.
//!
//! `find_period` nije rešenje sa stranice: pretraga u udvojenom tekstu, ali
//! preko `find` od mesta 1, bez odsecanja poslednjeg slova.

use leetcode_0459_repeated_substring_pattern::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 9_240, 10_000];
const ROUNDS: usize = 15;

fn find_period(s: String) -> bool {
    let doubled = s.repeat(2);
    doubled[1..].find(&s).is_some_and(|at| at + 1 < s.len())
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) as usize % limit
    }

    fn letters(&mut self, n: usize) -> String {
        (0..n)
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    match layout {
        "random" => random.letters(n),
        "repeat" => {
            // Slučajan delilac: svaki broj delova je jednako verovatan.
            let lengths: Vec<usize> = (1..n).filter(|len| n.is_multiple_of(*len)).collect();
            let len = lengths[random.below(lengths.len())];
            random.letters(len).repeat(n / len)
        }
        _ => {
            let first = random.below(25) as u8;
            let mut s = char::from(b'a' + first).to_string().repeat(n - 1);
            s.push(char::from(b'b' + first));
            s
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (200_000 / n).clamp(1, 2_000);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| text(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
                    }
                    start.elapsed()
                });
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova.
    // Inače neki pozivi plaćaju nove stranice, a neki ne.
    const ENV: &str = "LC_BENCH_CHILD";
    if std::env::var_os(ENV).is_none() {
        let this = std::env::current_exe().expect("putanja programa");
        let status = std::process::Command::new(this)
            .env(ENV, "1")
            .env("MALLOC_TRIM_THRESHOLD_", "1000000000")
            .env("MALLOC_MMAP_THRESHOLD_", "1000000000")
            .status()
            .expect("pokretanje merenja");
        std::process::exit(status.code().unwrap_or(1));
    }
    let mut sections = Vec::new();
    for layout in ["almost", "random", "repeat"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("find_period", find_period as Solver)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>11.1} ns");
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
