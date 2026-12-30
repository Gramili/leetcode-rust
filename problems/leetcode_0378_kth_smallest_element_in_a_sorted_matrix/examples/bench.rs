//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0378_kth_smallest_element_in_a_sorted_matrix --example bench`
//!
//! n je strana tabele (zadatak dozvoljava do 300). Rasporedi:
//! - `middle`: slučajni brojevi iz celog raspona, traži se srednji;
//! - `start`: isto, ali k = n, dakle blizu najmanjeg;
//! - `end`: isto, ali k = n², najveći broj;
//! - `few`: brojevi od 0 do 20, traži se srednji.
//!
//! `plain` nije rešenje sa stranice, nego uobičajen oblik pretrage po
//! vrednosti: granica ide na sredinu, a ne na najbliži broj iz tabele.

use leetcode_0378_kth_smallest_element_in_a_sorted_matrix::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/arena.rs"]
mod arena;
use arena::{Arena, in_arena};

#[global_allocator]
static ALLOCATOR: Arena = Arena;

const SIZES: [usize; 5] = [5, 10, 30, 100, 300];
const ROUNDS: usize = 21;

type Question = (Vec<Vec<i32>>, i32);

fn plain(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    let count = |limit: i32| {
        let (mut width, mut total) = (matrix[0].len(), 0);
        for row in &matrix {
            while width > 0 && row[width - 1] > limit {
                width -= 1;
            }
            total += width;
        }
        total
    };
    let mut low = matrix[0][0];
    let mut high = *matrix.last().and_then(|row| row.last()).unwrap();
    while low < high {
        let middle = low + (high.abs_diff(low) / 2) as i32;
        if count(middle) >= k as usize {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}

/// `count` pitanja, svako sa svojom tabelom. Kad bi se ponavljala ista,
/// procesor bi grananja naučio napamet.
fn questions(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Question> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            // Polje je zbir dela za red i dela za kolonu, pa tabela raste u
            // oba pravca, a jednaki brojevi ne leže svi u istom redu.
            let part_top = if layout == "few" { 11 } else { 1_000_000_001 };
            let mut side = || {
                let mut part: Vec<i64> = (0..n).map(|_| next(part_top) as i64).collect();
                part.sort_unstable();
                part
            };
            let (down, right) = (side(), side());
            let shift = if layout == "few" { 0 } else { 1_000_000_000 };
            let matrix = down
                .iter()
                .map(|a| right.iter().map(|b| (a + b - shift) as i32).collect())
                .collect();
            let k = match layout {
                "start" => n,
                "end" => n * n,
                _ => (n * n).div_ceil(2),
            };
            (matrix, k as i32)
        })
        .collect()
}

/// Rešenje koje ništa ne traži: samo primi tabelu i odbaci je. To se posebno
/// izmeri i oduzme od svakog rešenja.
fn only_drop(matrix: Vec<Vec<i32>>, _k: i32) -> i32 {
    black_box(&matrix);
    0
}

/// Medijana po pozivu za svako rešenje, u nanosekundama. U istom krugu sva
/// rešenja dobijaju ista pitanja.
fn measure(layout: &str, n: usize, solvers: &[Solution]) -> Vec<f64> {
    let cells = n * n;
    let size = (40_000 / cells).clamp(2, 500);
    let batches = (400_000 / (size * cells)).clamp(1, 20) as u64;
    let mut samples = vec![Vec::new(); solvers.len() - 1];
    for round in 0..ROUNDS as u64 {
        let mut spent = vec![Duration::ZERO; solvers.len()];
        for seed in round * batches..(round + 1) * batches {
            for (spent, solve) in spent.iter_mut().zip(solvers) {
                let batch = in_arena(|| questions(layout, n, size, seed));
                let start = Instant::now();
                for (matrix, k) in batch {
                    black_box(solve(black_box(matrix), black_box(k)));
                }
                *spent += start.elapsed();
            }
        }
        for (samples, time) in samples.iter_mut().zip(&spent[1..]) {
            let difference = time.as_nanos() as f64 - spent[0].as_nanos() as f64;
            samples.push(difference / (size as u64 * batches) as f64);
        }
    }
    samples
        .into_iter()
        .map(|mut rounds| {
            rounds.sort_by(f64::total_cmp);
            rounds[ROUNDS / 2].max(0.1)
        })
        .collect()
}

fn main() {
    let named: Vec<(&str, Solution)> = [("only_drop", only_drop as Solution)]
        .into_iter()
        .chain(SOLUTIONS)
        .chain([("plain", plain as Solution)])
        .collect();
    let solvers: Vec<Solution> = named.iter().map(|(_, solve)| *solve).collect();
    let mut sections = Vec::new();
    for layout in ["middle", "start", "end", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for ((name, _), ns) in named[1..].iter().zip(measure(layout, n, &solvers)) {
                println!("{layout:<6} n={n:>4}  {name:<12} {ns:>12.1} ns");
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
