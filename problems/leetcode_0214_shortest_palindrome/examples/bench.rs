//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0214_shortest_palindrome --example bench`
//!
//! Na osi je dužina teksta, do 50.000, koliko zadatak dozvoljava. Rasporedi:
//! - `random`: slučajna slova od a do z, pa je palindromski početak kratak;
//! - `same`: sva slova ista, pa je ceo tekst palindrom;
//! - `middle`: slova a, sa jednim b tik iza polovine. Svaki duži početak
//!   otkaže tek kod tog slova, što je za grubu silu najgore.

use leetcode_0214_shortest_palindrome::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) % limit
    }
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    // Slovo b se pomera za najviše dva mesta, da ulaz ne bude uvek isti.
    let odd_one = n / 2 + random.below(3) as usize;
    (0..n)
        .map(|i| match layout {
            "random" => char::from(b'a' + random.below(26) as u8),
            "middle" if i == odd_one => 'b',
            _ => 'a',
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(1, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(5) {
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
    for layout in ["random", "same", "middle"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
