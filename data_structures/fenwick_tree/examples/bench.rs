//! Meri običan niz, prefiksne zbirove, Fenwick tree i segmentno stablo, i
//! upisuje `bench.json`. `cargo run --release -p ds_fenwick_tree --example bench`
//!
//! U svakom rasporedu je broj vreme po jednoj operaciji, a mesta i granice su
//! nasumični:
//! - `pola`: naizmenično jedna izmena i jedan zbir;
//! - `citanje`: jedna izmena na 99 zbirova;
//! - `pravljenje`: od niza do strukture spremne za rad, po elementu.

use ds_fenwick_tree::{RangeSum, fenwick, plain, prefix, segment};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 3] = ["pola", "citanje", "pravljenje"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 16
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi ulaze za ceo krug i ne
/// meri se, a ni oslobađanje. Broj ulaza se udvostručuje dok krug ne traje
/// bar `ROUND`, pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let mut inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &mut inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se tri puta, a duži od sekunde jednom.
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Izmena je `(mesto, 0, true)`, a zbir `(od, do, false)`.
fn script(n: usize, one_in: usize, random: &mut Random) -> Vec<(usize, usize, bool)> {
    (0..1_000)
        .map(|step| {
            let (a, b) = (random.below(n), random.below(n + 1));
            if step % one_in == 0 {
                (a, 0, true)
            } else {
                (a.min(b), a.max(b), false)
            }
        })
        .collect()
}

fn run<S: RangeSum>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items: Vec<i64> = (0..n).map(|_| random.below(1_000) as i64).collect();
    if layout == "pravljenje" {
        let build = |kept: &mut Option<S>| *kept = Some(S::make(black_box(&items)));
        return measure(|| None, build) / n as f64;
    }
    let one_in = if layout == "pola" { 2 } else { 100 };
    let mut sums = S::make(&items);
    measure(
        || script(n, one_in, &mut random),
        |script| {
            for &(a, b, change) in &*script {
                if change {
                    sums.change(a, 3);
                } else {
                    black_box(sums.total(a, b));
                }
            }
        },
    ) / 1_000.0
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje i najveći n do kog merenje još ima smisla.
    let kinds: [(&str, Runner, [usize; 3]); 4] = [
        ("plain", run::<plain::Sums>, [ALL; 3]),
        ("prefix", run::<prefix::Sums>, [ALL; 3]),
        ("fenwick", run::<fenwick::Fenwick>, [ALL; 3]),
        ("segment", run::<segment::Segments>, [ALL; 3]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in LAYOUTS.iter().enumerate() {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, limits) in &kinds {
                if n > limits[which] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
