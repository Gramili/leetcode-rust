//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0133_clone_graph --example bench`
//!
//! n je broj čvorova; zadatak dozvoljava najviše 100, a veći grafovi
//! pokazuju kako vreme raste. Tri oblika grafa:
//! - `ring`: krug 1 - 2 - ... - n - 1, svaki čvor ima dva suseda;
//! - `sparse`: nasumično stablo i još n grana, oko četiri suseda po čvoru;
//! - `dense`: svaki sa svakim, n(n − 1) zapisa suseda (samo do n = 100).

use leetcode_0133_clone_graph::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Graph, graph_free, graph_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [4, 10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// Spisak suseda u LeetCode obliku. Brojevi čvorova se nasumično
/// ispremeštaju, da redosled vrednosti ne prati redosled obilaska.
fn adjacency(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let mut rows = vec![Vec::new(); n];
    let mut add = |a: usize, b: usize| {
        if a != b && !rows[a].contains(&(b as i32 + 1)) {
            rows[a].push(b as i32 + 1);
            rows[b].push(a as i32 + 1);
        }
    };
    let mut names: Vec<usize> = (0..n).collect();
    for i in (1..n).rev() {
        names.swap(i, random.below(i + 1));
    }
    match layout {
        "ring" => (0..n).for_each(|i| add(names[i], names[(i + 1) % n])),
        "sparse" => {
            (1..n).for_each(|b| add(names[random.below(b)], names[b]));
            (0..n).for_each(|_| add(random.below(n), random.below(n)));
        }
        _ => (0..n).for_each(|a| (a + 1..n).for_each(|b| add(names[a], names[b]))),
    }
    rows
}

/// Medijana po pozivu, u nanosekundama. Pravljenje grafa i oslobađanje
/// oba grafa se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačiji graf, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let graphs: Vec<Graph> = (0..size)
                    .map(|_| graph_from(&adjacency(layout, n, &mut random)))
                    .collect();
                let mut copies = Vec::with_capacity(size);
                let start = Instant::now();
                for graph in &graphs {
                    copies.push(solve(black_box(graph.clone())));
                }
                spent += start.elapsed();
                calls += size as u32;
                // Grane su jake veze u krug, pa graf ne nestaje sam.
                graphs.iter().chain(&copies).for_each(graph_free);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["ring", "sparse", "dense"] {
        let mut rows = Vec::new();
        for n in SIZES {
            if layout == "dense" && n > 100 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>11.1} ns");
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
