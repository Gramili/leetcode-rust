//! Meri tri rešenja i upisuje `bench.json`.
//! `cargo run --release -p algo_kruskal --example bench`
//!
//! Rasporedi: redak graf (oko 3 ivice po čvoru, kao mreža ulica), isti takav graf čije
//! ivice već stižu uređene po ceni, i gust graf (ivica između svaka dva čvora).
//! Uz vremena rešenja idu i delovi Kruskala: `sort` je samo kopiranje i uređivanje ivica,
//! a `uf` samo prolaz kroz već uređene ivice sa union-find. `lazy` je ceo Kruskal u kom
//! ivice ne stoje uređene, nego izlaze iz gomile jedna po jedna, dok god su potrebne.
//! Odeljak `lanac` meri union-find sa pravilima i bez njih, na zvezdi čije ivice redom
//! poskupljuju: bez ijednog pravila od nje nastaje lanac.

use algo_kruskal::{SOLUTIONS, Solver};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

type Edge = (usize, usize, i64);

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
/// Gust graf sa 10.000 čvorova ima 50 miliona ivica, pa se tu staje ranije.
const DENSE_MAX: usize = 3_000;
const NAIVE_MAX: usize = 3_000;
const CHAIN: [usize; 4] = [100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;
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
    fn cost(&mut self) -> i64 {
        1 + self.below(1_000_000) as i64
    }
}

/// Medijana po pozivu, u nanosekundama. Krug je bar jedan prolaz kroz sve ulaze, a sat se
/// čita oko celog kruga. Svaki poziv dobija drugi graf, da procesor ne nauči grananje.
fn measure<T>(inputs: &[T], mut call: impl FnMut(&T)) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut times = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..times {
                    inputs.iter().for_each(&mut call);
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(times) / inputs.len() as f64;
                }
                times *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn graph(n: usize, layout: &str, random: &mut Random) -> Vec<Edge> {
    let mut list = Vec::new();
    if layout == "gust" {
        for a in 0..n {
            for b in a + 1..n {
                list.push((a, b, random.cost()));
            }
        }
        return list;
    }
    // Svaki čvor je vezan za nekog ranijeg, pa je graf povezan; ostalo je slučajno.
    for v in 1..n {
        list.push((random.below(v), v, random.cost()));
    }
    for _ in 0..2 * n {
        let (a, b) = (random.below(n), random.below(n));
        if a != b {
            list.push((a, b, random.cost()));
        }
    }
    if layout == "uredjen" {
        list.sort_by_key(|e| e.2);
    }
    list
}

fn sorted(edges: &[Edge]) -> Vec<Edge> {
    let mut order = edges.to_vec();
    order.sort_unstable_by_key(|&(_, _, w)| w);
    order
}

/// Union-find čija se dva pravila mogu isključiti, svako posebno.
struct Groups<const BY_SIZE: bool, const SHORTEN: bool> {
    parent: Vec<usize>,
    size: Vec<usize>,
}

impl<const BY_SIZE: bool, const SHORTEN: bool> Groups<BY_SIZE, SHORTEN> {
    fn new(n: usize) -> Self {
        Groups {
            parent: (0..n).collect(),
            size: vec![1; n],
        }
    }
    fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            if SHORTEN {
                self.parent[x] = self.parent[self.parent[x]];
            }
            x = self.parent[x];
        }
        x
    }
    fn union(&mut self, a: usize, b: usize) -> bool {
        let (x, y) = (self.find(a), self.find(b));
        if x == y {
            return false;
        }
        // Bez pravila prva grupa uvek ide pod drugu.
        let (small, big) = if BY_SIZE && self.size[x] >= self.size[y] {
            (y, x)
        } else {
            (x, y)
        };
        self.parent[small] = big;
        self.size[big] += self.size[small];
        true
    }
}

/// Prolaz kroz uređene ivice, sa ranim stajanjem kao u rešenju.
fn pass<const BY_SIZE: bool, const SHORTEN: bool>(n: usize, order: &[Edge]) -> i64 {
    let mut groups = Groups::<BY_SIZE, SHORTEN>::new(n);
    let (mut total, mut taken) = (0, 0);
    for &(a, b, w) in order {
        if taken + 1 >= n {
            break;
        }
        if groups.union(a, b) {
            taken += 1;
            total += w;
        }
    }
    total
}

/// Kruskal sa gomilom: pravljenje gomile je O(E), a uređuje se samo ono što izađe.
fn lazy(n: usize, edges: &[Edge]) -> (i64, Vec<Edge>) {
    let mut heap: BinaryHeap<_> = edges.iter().map(|&(a, b, w)| Reverse((w, a, b))).collect();
    let mut groups = Groups::<true, true>::new(n);
    let (mut total, mut tree) = (0, Vec::new());
    while tree.len() + 1 < n {
        let Some(Reverse((w, a, b))) = heap.pop() else {
            break;
        };
        if groups.union(a, b) {
            total += w;
            tree.push((a, b, w));
        }
    }
    (total, tree)
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["redak", "uredjen", "gust"] {
        let mut rows = Vec::new();
        for n in SIZES {
            if layout == "gust" && n > DENSE_MAX {
                continue;
            }
            let size = if layout == "gust" { n * n / 2 } else { 3 * n };
            let count = (300_000 / size).clamp(2, 256);
            let graphs: Vec<Vec<Edge>> =
                (0..count).map(|_| graph(n, layout, &mut random)).collect();
            let orders: Vec<Vec<Edge>> = graphs.iter().map(|g| sorted(g)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            let mut add = |name: &str, ns: Option<f64>| {
                let ns = ns.map_or("null".to_string(), |ns| format!("{ns:.1}"));
                println!("{layout:<8} n={n:>6}  {name:<8} {ns:>14} ns");
                fields.push(format!("\"{name}\": {ns}"));
            };
            for (name, solve) in SOLUTIONS {
                let solve: Solver = solve;
                // Na 10.000 čvorova jedan poziv traje preko sekunde.
                if name == "naive" && n > NAIVE_MAX {
                    add(name, None);
                    continue;
                }
                let ns = measure(&graphs, |g| {
                    black_box(solve(n, black_box(g)));
                });
                add(name, Some(ns));
            }
            for g in &graphs {
                let want = SOLUTIONS[1].1(n, g).map(|t| t.0);
                assert_eq!(Some(lazy(n, g).0), want);
            }
            add(
                "lazy",
                Some(measure(&graphs, |g| {
                    black_box(lazy(n, black_box(g)));
                })),
            );
            add(
                "sort",
                Some(measure(&graphs, |g| {
                    black_box(sorted(black_box(g)));
                })),
            );
            add(
                "uf",
                Some(measure(&orders, |g| {
                    black_box(pass::<true, true>(n, black_box(g)));
                })),
            );
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    type Pass = fn(usize, &[Edge]) -> i64;
    let variants: [(&str, Pass); 4] = [
        ("plain", pass::<false, false>),
        ("by_size", pass::<true, false>),
        ("shorten", pass::<false, true>),
        ("both", pass::<true, true>),
    ];
    let mut rows = Vec::new();
    for n in CHAIN {
        let star: Vec<Edge> = (1..n).map(|v| (0, v, v as i64)).collect();
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, run) in variants {
            // Lanac od 100.000 znači pet milijardi koraka po pozivu.
            if name == "plain" && n > 10_000 {
                fields.push("\"plain\": null".to_string());
                continue;
            }
            let ns = measure(std::slice::from_ref(&star), |g| {
                black_box(run(n, black_box(g)));
            });
            println!("lanac    n={n:>6}  {name:<8} {ns:>14.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    sections.push(format!("  \"lanac\": [\n{}\n  ]", rows.join(",\n")));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
