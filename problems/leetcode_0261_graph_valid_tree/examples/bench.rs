//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0261_graph_valid_tree --example bench`
//!
//! n je broj čvorova, najviše 2.000. Brojevi čvorova i veze su izmešani, da
//! redosled u ulazu ništa ne odaje. Oblici:
//! - `tree`: svaki čvor je vezan za nasumičan raniji;
//! - `chain`: jedan dugačak lanac;
//! - `cycle`: n - 1 veza, ali jedna zatvara krug, pa je jedan deo odvojen;
//! - `extra`: 2,5 veza po čvoru, dakle očigledno previše.
//!
//! `counted_walk` nije na stranici: obilazak koji prvo proveri broj veza i
//! ima sve susede u jednom nizu.

use leetcode_0261_graph_valid_tree::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 2_000];
const ROUNDS: usize = 15;

type Input = (i32, Vec<Vec<i32>>);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            items.swap(i, self.below(i + 1));
        }
    }
}

fn counted_walk(n: i32, edges: Vec<Vec<i32>>) -> bool {
    let n = n as usize;
    if edges.len() != n - 1 {
        return false;
    }
    let mut start = vec![0_u32; n + 1];
    for edge in &edges {
        start[edge[0] as usize] += 1;
        start[edge[1] as usize] += 1;
    }
    let mut end = 0;
    for slot in start.iter_mut() {
        end += *slot;
        *slot = end;
    }
    let mut next = vec![0_u32; 2 * edges.len()];
    for edge in &edges {
        for (a, b) in [(edge[0], edge[1]), (edge[1], edge[0])] {
            let slot = &mut start[a as usize];
            *slot -= 1;
            next[*slot as usize] = b as u32;
        }
    }
    let mut seen = vec![false; n];
    seen[0] = true;
    let mut queue = Vec::with_capacity(n);
    queue.push(0_usize);
    let mut head = 0;
    while head < queue.len() {
        let here = queue[head];
        head += 1;
        for &to in &next[start[here] as usize..start[here + 1] as usize] {
            if !seen[to as usize] {
                seen[to as usize] = true;
                queue.push(to as usize);
            }
        }
    }
    queue.len() == n
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let mut edges: Vec<(usize, usize)> = match layout {
        "chain" => (1..n).map(|v| (v - 1, v)).collect(),
        "extra" => {
            let mut seen = HashSet::new();
            while seen.len() < n * 5 / 2 {
                let (a, b) = (random.below(n), random.below(n));
                if a < b {
                    seen.insert((a, b));
                }
            }
            let mut edges: Vec<_> = seen.into_iter().collect();
            edges.sort_unstable();
            edges
        }
        _ => (1..n).map(|v| (random.below(v), v)).collect(),
    };
    if layout == "cycle" {
        // Čvor n - 1 je list. Njegova veza se menja vezom koja već
        // povezanom čvoru 1 i njegovom rođaku daje drugi put.
        edges.pop();
        let other = (2..n - 1).find(|&v| edges[v - 1] != (1, v));
        edges.push((1, other.expect("bar jedan nije dete čvora 1")));
    }
    let mut names: Vec<usize> = (0..n).collect();
    random.shuffle(&mut names);
    random.shuffle(&mut edges);
    let edge = |&(a, b): &(usize, usize)| {
        let (a, b) = if random.below(2) == 0 { (a, b) } else { (b, a) };
        vec![names[a] as i32, names[b] as i32]
    };
    (n as i32, edges.iter().map(edge).collect())
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik veza, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (n, edges) in batch {
                    black_box(solve(n, black_box(edges)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["tree", "chain", "cycle", "extra"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiji graf, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 40_000 / n);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("counted_walk", counted_walk as Solver)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<6} n={n:>5}  {name:<13} {ns:>10.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
