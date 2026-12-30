//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0341_flatten_nested_list_iterator --example bench`
//!
//! n je ukupan broj brojeva u svim spiskovima. Četiri merenja:
//! - `random`: na svakom nivou brojevi i spiskovi izmešani, nasumično;
//! - `flat`: brojevi su u spiskovima po 50, svi na dubini 2;
//! - `deep`: lanci dubine 50, sa po jednim brojem na svakom nivou;
//! - `first`: kao `random`, ali se uzme samo prvih pet brojeva.
//!
//! Iterator dobija spisak kao svoj, pa je i oslobađanje deo svakog merenja.
//! Koliko ono samo traje pokazuje `release`, koje ne čita nijedan broj.
//! `nested` nije rešenje sa stranice: iterator u iteratoru, bez steka.

use leetcode_0341_flatten_nested_list_iterator::{Runner, SOLUTIONS};
use leetcode_types::NestedInteger::{self, Int, List};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;
const DEPTH: usize = 50;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn number(&mut self) -> NestedInteger {
        Int(self.below(201) as i32 - 100)
    }
}

/// Tačno n brojeva, podeljenih na brojeve i manje spiskove.
fn mixed(mut n: usize, depth: usize, random: &mut Random) -> Vec<NestedInteger> {
    let mut items = Vec::new();
    while n > 0 {
        if depth == DEPTH || n == 1 || random.below(2) == 0 {
            items.push(random.number());
            n -= 1;
        } else {
            let part = 1 + random.below(n - 1);
            items.push(List(mixed(part, depth + 1, random)));
            n -= part;
        }
    }
    items
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<NestedInteger> {
    let groups = |size: usize| (0..n.div_ceil(size)).map(move |g| size.min(n - g * size));
    match layout {
        "random" | "first" => mixed(n, 1, random),
        "flat" => groups(50)
            .map(|size| List((0..size).map(|_| random.number()).collect()))
            .collect(),
        _ => groups(DEPTH - 1)
            .map(|size| {
                let inner = vec![random.number()];
                List((1..size).fold(inner, |inner, _| vec![random.number(), List(inner)]))
            })
            .collect(),
    }
}

/// Samo oslobodi spisak.
fn release(items: Vec<NestedInteger>, _: usize, _: &mut Vec<i32>) {
    drop(items);
}

/// Iterator za jedan spisak, koji u sebi drži iterator za unutrašnji.
struct Nested {
    items: std::vec::IntoIter<NestedInteger>,
    inner: Option<Box<Nested>>,
}

impl Iterator for Nested {
    type Item = i32;
    fn next(&mut self) -> Option<i32> {
        loop {
            // Svaki broj putuje naviše kroz sve otvorene nivoe.
            if let Some(number) = self.inner.as_mut().and_then(|inner| inner.next()) {
                return Some(number);
            }
            self.inner = match self.items.next()? {
                Int(number) => {
                    self.inner = None;
                    return Some(number);
                }
                List(inner) => Some(Box::new(Nested {
                    items: inner.into_iter(),
                    inner: None,
                })),
            };
        }
    }
}

fn nested(items: Vec<NestedInteger>, limit: usize, out: &mut Vec<i32>) {
    let items = items.into_iter();
    out.extend(Nested { items, inner: None }.take(limit));
}

/// Medijana po pozivu, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv dobija drugačiji spisak, da procesor ne bi naučio napamet
    // kuda grananja idu.
    let size = 1_000.min(1 + 40_000 / n);
    let limit = if layout == "first" { 5 } else { n };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                // Mesto za rezultat je spremno pre merenja, i isto je svima.
                let mut out: Vec<i32> = Vec::with_capacity(n);
                let start = Instant::now();
                for list in batch {
                    out.clear();
                    run(black_box(list), limit, &mut out);
                    black_box(&out);
                }
                spent += start.elapsed();
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "flat", "deep", "first"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS
                .into_iter()
                .chain([("nested", nested as Runner), ("release", release)])
            {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>12.1} ns");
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
