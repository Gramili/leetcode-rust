//! Meri običan niz, segment tree bez odlaganja i sa njim, i Fenwick tree na
//! poslu koji i on ume. Upisuje `bench.json`.
//! `cargo run --release -p ds_segment_tree --example bench`
//!
//! Izmena i pitanje se smenjuju, a broj je vreme po jednoj operaciji:
//! - `opseg`: izmena nasumičnog opsega, pa najmanji u nasumičnom opsegu;
//! - `kratko`: isto, ali su svi opsezi dugi najviše 16 elemenata;
//! - `zbir`: izmena opsega, pa zbir opsega (`fenwick` su dva stabla);
//! - `tacka`: izmena jednog elementa, pa zbir opsega (jedan Fenwick).

use ds_segment_tree::fenwick::{Fenwick, RangeFenwick};
use ds_segment_tree::{RangeTool, eager::EagerTree, lazy::SegmentTree, plain::Plain};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 4] = ["opseg", "kratko", "zbir", "tacka"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
const STEPS: usize = 500;

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Jedna izmena i jedno pitanje, svako sa svojim opsegom.
struct Step {
    change: (usize, usize),
    delta: i64,
    ask: (usize, usize),
}

/// Medijana po operaciji, u nanosekundama. Ulazi se prave pre merenja, uvek
/// novi, a njihov broj raste dok krug ne traje bar `ROUND`.
fn measure(mut prepare: impl FnMut() -> Vec<Step>, mut work: impl FnMut(&Step)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let inputs: Vec<Vec<Step>> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for step in inputs.iter().flatten() {
            work(step);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        let calls = inputs.iter().map(Vec::len).sum::<usize>() * 2;
        samples.push(spent.as_nanos() as f64 / calls as f64);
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

fn steps(layout: &str, n: usize, count: usize, random: &mut Random) -> Vec<Step> {
    let mut range = |longest: usize| {
        if longest < n {
            let from = random.below(n - longest + 1);
            return (from, from + 1 + random.below(longest));
        }
        let (a, b) = (random.below(n), random.below(n));
        (a.min(b), a.max(b) + 1)
    };
    let (change, ask) = match layout {
        "kratko" => (16, 16),
        "tacka" => (1, n),
        _ => (n, n),
    };
    (0..count)
        .map(|i| Step {
            change: range(change),
            // Naizmenično gore i dole, da brojevi ne odu predaleko.
            delta: if i % 2 == 0 { 3 } else { -3 },
            ask: range(ask),
        })
        .collect()
}

fn input(n: usize) -> (Random, Vec<i64>) {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items = (0..n).map(|_| random.below(1_000) as i64).collect();
    (random, items)
}

/// Kad je jedan korak dugačak, u krugu ih je manje.
fn count(n: usize) -> usize {
    (STEPS * 1_000 / n).clamp(20, STEPS)
}

fn run<S: RangeTool>(layout: &str, n: usize) -> f64 {
    let (mut random, items) = input(n);
    let mut tool = S::make(&items);
    let sums = matches!(layout, "zbir" | "tacka");
    measure(
        || steps(layout, n, count(n), &mut random),
        |step| {
            tool.change(step.change.0, step.change.1, step.delta);
            if sums {
                black_box(tool.sum(step.ask.0, step.ask.1));
            } else {
                black_box(tool.min(step.ask.0, step.ask.1));
            }
        },
    )
}

fn run_fenwick(layout: &str, n: usize) -> f64 {
    let (mut random, items) = input(n);
    let prepare = || steps(layout, n, count(n), &mut random);
    if layout == "zbir" {
        let mut two = RangeFenwick::new(&items);
        return measure(prepare, |step| {
            two.change(step.change.0, step.change.1, step.delta);
            black_box(two.sum(step.ask.0, step.ask.1));
        });
    }
    let mut one = Fenwick::new(&items);
    measure(prepare, |step| {
        one.add(step.change.0, step.delta);
        black_box(one.prefix(step.ask.1) - one.prefix(step.ask.0));
    })
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 4] = [
        ("plain", run::<Plain>),
        ("eager", run::<EagerTree>),
        ("lazy", run::<SegmentTree>),
        ("fenwick", run_fenwick),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                // Fenwick tree ne ume najmanji.
                if name == "fenwick" && !matches!(layout, "zbir" | "tacka") {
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
