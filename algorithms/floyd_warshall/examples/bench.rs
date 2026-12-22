//! Meri rešenja na retkom i gustom grafu i upisuje `bench.json`.
//! `cargo run --release -p algo_floyd_warshall --example bench`
//!
//! „redak“ ima 3 ivice po čvoru, „gust“ ivicu između svaka dva čvora. „gustina“ drži broj
//! čvorova na 300 i menja broj ivica po čvoru (to je tu `n`). „oblici“ su varijante iste
//! trostruke petlje. Svi grafovi imaju negativnih cena, a nemaju negativnog kruga.

use algo_floyd_warshall::{
    Edge, bellman_for_each, by_columns, closure, costs_only, doubling, floyd, johnson, nested,
    with_branch,
};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 200, 300, 1_000];
const DEGREES: [usize; 7] = [3, 6, 10, 20, 40, 100, 299];
const ROUNDS: usize = 15;
/// Kad jedan poziv traje ovoliko, dovoljno je pet krugova.
const LONG: f64 = 2e8;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut times = 1u32;
    let mut samples: Vec<f64> = Vec::new();
    while samples.len() < ROUNDS && !(samples.len() >= 5 && samples[0] > LONG) {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// `degree` ivica iz svakog čvora, izmešanim redom; jedna ide u sledeći čvor, pa se odasvud
/// stiže svuda. Cena se pomeri za visina[u] - visina[v]: na krugu se visine ponište, zbir
/// ostaje pozitivan, pa ima negativnih cena a nema negativnog kruga.
fn graph(n: usize, degree: usize, random: &mut Random) -> Vec<Edge> {
    let height: Vec<i32> = (0..n).map(|_| random.below(1000) as i32).collect();
    let mut list = Vec::with_capacity(n * degree);
    for u in 0..n {
        for step in 1..=degree.min(n - 1) {
            let v = if step == 1 || degree >= n - 1 {
                (u + step) % n
            } else {
                (u + 1 + random.below(n - 1)) % n
            };
            let cost = 1 + random.below(1000) as i32;
            list.push((u, v, cost + height[u] - height[v]));
        }
    }
    for i in (1..list.len()).rev() {
        list.swap(i, random.below(i + 1));
    }
    list
}

type Run<'a> = (&'a str, &'a dyn Fn(usize, &[Edge]));

/// Jedan red tabele: sva rešenja nad istim grafovima, svaki poziv nad sledećim.
fn row(label: usize, n: usize, degree: usize, runs: &[Run], random: &mut Random) -> String {
    let count = if n < 1_000 { 8 } else { 3 };
    let graphs: Vec<Vec<Edge>> = (0..count).map(|_| graph(n, degree, random)).collect();
    let mut fields = vec![format!("\"n\": {label}")];
    for (name, run) in runs {
        // Na 1.000 čvorova udvostručavanje traje više sekundi, a gust graf i Bellman-Ford.
        if n == 1_000 && (*name == "doubling" || (*name == "bellman" && degree > 10)) {
            fields.push(format!("\"{name}\": null"));
            continue;
        }
        let mut turn = 0;
        let ns = measure(|| {
            turn = (turn + 1) % count;
            run(n, black_box(&graphs[turn]));
        });
        println!("n={n:>5} stepen={degree:>4}  {name:<9} {ns:>14.1} ns");
        fields.push(format!("\"{name}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let solvers: [Run; 4] = [
        ("doubling", &|n, e| {
            drop(black_box(doubling::all_pairs(n, e)))
        }),
        ("floyd", &|n, e| drop(black_box(floyd::all_pairs(n, e)))),
        ("johnson", &|n, e| drop(black_box(johnson::all_pairs(n, e)))),
        ("bellman", &|n, e| drop(black_box(bellman_for_each(n, e)))),
    ];
    let shapes: [Run; 6] = [
        ("floyd", &|n, e| drop(black_box(floyd::all_pairs(n, e)))),
        ("costs", &|n, e| drop(black_box(costs_only(n, e)))),
        ("branch", &|n, e| drop(black_box(with_branch(n, e)))),
        ("columns", &|n, e| drop(black_box(by_columns(n, e)))),
        ("nested", &|n, e| drop(black_box(nested(n, e)))),
        ("closure", &|n, e| drop(black_box(closure(n, e)))),
    ];
    let mut sections = Vec::new();
    for (layout, dense) in [("redak", false), ("gust", true)] {
        let rows: Vec<String> = SIZES
            .iter()
            .map(|&n| row(n, n, if dense { n - 1 } else { 3 }, &solvers, &mut random))
            .collect();
        sections.push((layout, rows));
    }
    let rows = DEGREES.map(|d| row(d, 300, d, &solvers[1..], &mut random));
    sections.push(("gustina", rows.to_vec()));
    let rows = [100, 300].map(|n| row(n, n, 10, &shapes, &mut random));
    sections.push(("oblici", rows.to_vec()));

    let text: Vec<String> = sections
        .iter()
        .map(|(name, rows)| format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")))
        .collect();
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", text.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
