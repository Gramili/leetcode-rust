//! Meri oba obilaska i upisuje `bench.json`, zajedno sa dužinom nađenog puta.
//! `cargo run --release -p algo_bfs --example bench`
//!
//! Dva grafa: slučajan (prosečno 6 suseda) i mreža polja, kao mapa u igri.
//! U krugu se traži put između više slučajnih parova čvorova, isti za oba.

use algo_bfs::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const PAIRS: usize = 64;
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
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut times = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..times {
                    round();
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(times);
                }
                times *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn from_edges(n: usize, edges: &[(usize, usize)]) -> Vec<Vec<usize>> {
    let mut graph = vec![Vec::new(); n];
    for &(a, b) in edges {
        graph[a].push(b);
        graph[b].push(a);
    }
    for list in &mut graph {
        list.sort_unstable();
        list.dedup();
    }
    graph
}

/// Svaki čvor je vezan za nekog ranijeg (graf je povezan), plus 2n slučajnih ivica.
fn random_graph(n: usize, random: &mut Random) -> Vec<Vec<usize>> {
    let mut edges: Vec<(usize, usize)> = (1..n).map(|v| (random.below(v), v)).collect();
    for _ in 0..2 * n {
        let (a, b) = (random.below(n), random.below(n));
        if a != b {
            edges.push((a, b));
        }
    }
    from_edges(n, &edges)
}

/// Mreža sa oko n polja; svako polje je vezano za desno i donje.
fn grid(n: usize) -> Vec<Vec<usize>> {
    let side = (n as f64).sqrt().round() as usize;
    let mut edges = Vec::new();
    for row in 0..side {
        for col in 0..side {
            let v = row * side + col;
            if col + 1 < side {
                edges.push((v, v + 1));
            }
            if row + 1 < side {
                edges.push((v, v + side));
            }
        }
    }
    from_edges(side * side, &edges)
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "mreza"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let graph = match layout {
                "mreza" => grid(n),
                _ => random_graph(n, &mut random),
            };
            let pairs: Vec<(usize, usize)> = (0..PAIRS)
                .map(|_| (random.below(graph.len()), random.below(graph.len())))
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, find) in SOLUTIONS {
                let ns = measure(|| {
                    for &(s, t) in &pairs {
                        black_box(find(black_box(&graph), s, t));
                    }
                }) / PAIRS as f64;
                // Prosečna dužina puta, u ivicama.
                let edges: usize = pairs
                    .iter()
                    .map(|&(s, t)| find(&graph, s, t).expect("graf je povezan").len() - 1)
                    .sum();
                let len = edges as f64 / PAIRS as f64;
                println!("{layout:<9} n={n:>7}  {name:<4} {ns:>12.1} ns  {len:>9.1} ivica");
                fields.push(format!("\"{name}\": {ns:.1}, \"{name}_len\": {len:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
