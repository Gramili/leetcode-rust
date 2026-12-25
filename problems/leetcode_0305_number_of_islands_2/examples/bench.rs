//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0305_number_of_islands_2 --example bench`
//!
//! n je broj dodatih polja (zadatak ga zove k), najviše 10.000. Oblici:
//! - `random`: mreža √n × √n, sva polja nasumičnim redom;
//! - `rows`: ista mreža, polja redom kao u tekstu, jedno ostrvo raste;
//! - `pairs`: jedan red od n polja: prvo svako drugo, pa ona između tako
//!   da se uvek spajaju dva jednako velika ostrva;
//! - `sparse`: mreža 100 × 100, a n nasumičnih polja u njoj.
//!
//! `hash_sets` nije na stranici: Union-Find čiji su nizovi heš mape, pa ne
//! zauzima ništa za vodu. `one_array` je Union-Find sa jednim nizom.

use leetcode_0305_number_of_islands_2::{SOLUTIONS, Solver};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [16, 100, 1_024, 10_000];
const ROUNDS: usize = 11;

type Input = (i32, i32, Vec<Vec<i32>>);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn hash_sets(_: i32, _: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {
    type Cell = (i32, i32);
    fn find(up: &mut HashMap<Cell, (Cell, u32)>, mut x: Cell) -> (Cell, u32) {
        loop {
            let (parent, size) = up[&x];
            if parent == x {
                return (x, size);
            }
            let grand = up[&parent].0;
            up.get_mut(&x).unwrap().0 = grand;
            x = grand;
        }
    }
    let mut up = HashMap::new();
    let mut islands = 0;
    let mut answer = Vec::with_capacity(positions.len());
    for p in &positions {
        let (r, c) = (p[0], p[1]);
        if !up.contains_key(&(r, c)) {
            up.insert((r, c), ((r, c), 1));
            islands += 1;
            for next in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)] {
                if up.contains_key(&next) {
                    let (a, b) = (find(&mut up, (r, c)), find(&mut up, next));
                    if a.0 != b.0 {
                        let (big, small) = if a.1 < b.1 { (b, a) } else { (a, b) };
                        up.insert(small.0, (big.0, small.1));
                        up.insert(big.0, (big.0, a.1 + b.1));
                        islands -= 1;
                    }
                }
            }
        }
        answer.push(islands);
    }
    answer
}

/// Jedan niz umesto dva: predstavnik umesto roditelja čuva veličinu ostrva,
/// sa minusom.
fn one_array(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {
    const WATER: i32 = i32::MIN;
    fn find(up: &mut [i32], mut x: usize) -> usize {
        while up[x] >= 0 {
            let parent = up[x] as usize;
            if up[parent] < 0 {
                return parent;
            }
            up[x] = up[parent];
            x = up[parent] as usize;
        }
        x
    }
    let (rows, cols) = (m as usize, n as usize);
    let mut up = vec![WATER; rows * cols];
    let mut islands = 0;
    let mut answer = Vec::with_capacity(positions.len());
    for position in &positions {
        let (r, c) = (position[0] as usize, position[1] as usize);
        let here = r * cols + c;
        if up[here] == WATER {
            up[here] = -1;
            islands += 1;
            let mut root = here;
            for (exists, next) in [
                (r > 0, here.wrapping_sub(cols)),
                (r + 1 < rows, here + cols),
                (c > 0, here.wrapping_sub(1)),
                (c + 1 < cols, here + 1),
            ] {
                if !exists || up[next] == WATER {
                    continue;
                }
                let other = find(&mut up, next);
                if other != root {
                    let (big, small) = if up[root] > up[other] {
                        (other, root)
                    } else {
                        (root, other)
                    };
                    up[big] += up[small];
                    up[small] = big as i32;
                    root = big;
                    islands -= 1;
                }
            }
        }
        answer.push(islands);
    }
    answer
}

fn make(layout: &str, k: usize, random: &mut Random) -> Input {
    let (m, n) = match layout {
        "pairs" => (1, k),
        "sparse" => (100, 100),
        _ => (k.isqrt(), k.isqrt()),
    };
    let mut cells: Vec<usize> = (0..m * n).collect();
    match layout {
        // Polje sa t nula na kraju binarnog zapisa ide u krug t: prvo parna,
        // pa ona koja spajaju po dva, pa po četiri...
        "pairs" => cells.sort_by_key(|c| (c + 1).trailing_zeros()),
        "rows" => {}
        _ => {
            for i in (1..cells.len()).rev() {
                cells.swap(i, random.below(i + 1));
            }
            cells.truncate(k);
        }
    }
    let position = |c: usize| vec![(c / n) as i32, (c % n) as i32];
    (
        m as i32,
        n as i32,
        cells.into_iter().map(position).collect(),
    )
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik spiska, pa
/// se kopije prave van merenja, a oslobađanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (m, n, positions) in batch {
                    black_box(solve(m, n, black_box(positions)));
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
    for layout in ["random", "rows", "pairs", "sparse"] {
        let mut rows = Vec::new();
        for k in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 40_000 / k);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, k, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {k}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("hash_sets", hash_sets as Solver)])
                .chain([("one_array", one_array as Solver)])
            {
                // 10.000 obilazaka mreže od 10.000 polja traje oko sekunde.
                let slow = name == "recount" && (k > 1_024 || layout == "sparse" && k > 100);
                if slow {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let few = if name == "recount" {
                    4.min(inputs.len())
                } else {
                    inputs.len()
                };
                let ns = measure(solve, &inputs[..few]);
                println!("{layout:<6} n={k:>6}  {name:<10} {ns:>12.1} ns");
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
