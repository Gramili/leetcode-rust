//! Meri oznake, stabla bez pravila, Union-Find i svako pravilo posebno, i
//! upisuje `bench.json`. `cargo run --release -p ds_union_find --example bench`
//!
//! Tri rasporeda:
//! - `nasumicno`: n elemenata i n spajanja nasumičnih parova. Vreme po
//!   spajanju, zajedno sa pravljenjem strukture;
//! - `zvezda`: element 0 se redom spaja sa svim ostalima. Vreme po spajanju;
//! - `pitanja`: posle n/2 nasumičnih spajanja pita se za nasumične parove da
//!   li su u istoj grupi. Vreme po pitanju.

use ds_union_find::{Sets, forest, labels, partial, union_find::UnionFind};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 3] = ["nasumicno", "zvezda", "pitanja"];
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

fn pairs(n: usize, count: usize, random: &mut Random) -> Vec<(usize, usize)> {
    (0..count)
        .map(|_| (random.below(n), random.below(n)))
        .collect()
}

fn run<S: Sets>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    match layout {
        "pitanja" => {
            let mut sets = S::make(n);
            for (a, b) in pairs(n, n / 2, &mut random) {
                sets.join(a, b);
            }
            measure(
                || pairs(n, 1_000, &mut random),
                |asked| {
                    let same = asked.iter().filter(|&&(a, b)| sets.root(a) == sets.root(b));
                    black_box(same.count());
                },
            ) / 1_000.0
        }
        _ => {
            let input = || match layout {
                "zvezda" => ((1..n).map(|i| (0, i)).collect(), None),
                _ => (pairs(n, n, &mut random), None),
            };
            measure(input, |(joins, kept)| {
                let mut sets = S::make(n);
                for &(a, b) in &*joins {
                    sets.join(a, b);
                }
                // Struktura se oslobađa tek posle merenja.
                *kept = Some(sets);
            }) / n as f64
        }
    }
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje i najveći n do kog merenje još ima smisla.
    let kinds: [(&str, Runner, [usize; 3]); 5] = [
        ("labels", run::<labels::Groups>, [100_000, 100_000, 100_000]),
        ("forest", run::<forest::Groups>, [100_000, 10_000, 100_000]),
        ("union_find", run::<UnionFind>, [ALL; 3]),
        ("by_size", run::<partial::Groups<true, false>>, [ALL; 3]),
        ("shorten", run::<partial::Groups<false, true>>, [ALL; 3]),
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
