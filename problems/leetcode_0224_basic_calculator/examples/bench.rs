//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0224_basic_calculator --example bench`
//!
//! Na osi je broj znakova, do 300.000, koliko zadatak dozvoljava. Rasporedi:
//! - `mixed`: brojevi do 999 i zagrade, najviše četiri jedna u drugoj;
//! - `flat`: bez ijedne zagrade;
//! - `deep`: `1-(2-(3-(...)))`, svaka zagrada sadrži sve ostale.

use leetcode_0224_basic_calculator::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 300_000];
/// Gruba sila je kvadratna, pa se duže od ovoga ne meri.
const BRUTE_LIMIT: usize = 10_000;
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

/// Izraz od najviše n znakova. Svaki poziv dobija drugačiji.
fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let mut out = String::with_capacity(n + 8);
    if layout == "deep" {
        // Po nivou četiri znaka: cifra, minus i obe zagrade.
        let levels = (n - 1) / 4;
        for _ in 0..levels {
            out.push(char::from(b'0' + random.below(10) as u8));
            out.push_str("-(");
        }
        out.push('7');
        out.extend(std::iter::repeat_n(')', levels));
        return out;
    }
    let mut open = 0;
    while out.len() + open + 9 < n {
        while layout == "mixed" && open < 4 && random.below(4) == 0 {
            out.push('(');
            open += 1;
        }
        out.push_str(&random.below(1000).to_string());
        while open > 0 && random.below(3) == 0 {
            out.push(')');
            open -= 1;
        }
        out.push_str([" + ", " - "][random.below(2) as usize]);
    }
    out.push_str(&random.below(1000).to_string());
    out.extend(std::iter::repeat_n(')', open));
    out
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(1, 300);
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
    // Rekurzija na najdubljem ulazu jedva staje u uobičajen stack od 8 MB.
    let deep = std::thread::Builder::new().stack_size(1 << 30);
    deep.spawn(run).expect("nit").join().expect("merenje");
}

fn run() {
    let mut sections = Vec::new();
    for layout in ["mixed", "flat", "deep"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "innermost" && n > BRUTE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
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
