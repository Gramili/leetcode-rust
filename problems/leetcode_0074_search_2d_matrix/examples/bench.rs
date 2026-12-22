//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0074_search_2d_matrix --example bench`
//!
//! Tabela je n x n, a zadatak dozvoljava do 100 x 100. Rasporedi:
//! - `hit`: traži se nasumičan broj iz tabele;
//! - `miss`: traži se broj kog nema, a pao bi na nasumično mesto;
//! - `corner`: traži se broj blizu donjeg levog ugla, do kog je
//!   stepenicama najduži put.

use leetcode_0074_search_2d_matrix::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/arena.rs"]
mod arena;
use arena::{Arena, in_arena};

#[global_allocator]
static ALLOCATOR: Arena = Arena;

const SIZES: [usize; 7] = [2, 5, 10, 20, 50, 100, 300];
const ROUNDS: usize = 31;

type Question = (Vec<Vec<i32>>, i32);

/// `count` pitanja, svako sa svojom tabelom i svojim traženim brojem. Kad
/// bi se ponavljalo isto, procesor bi grananja naučio napamet.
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
            // Samo parni brojevi, pa neparnog sigurno nema.
            let mut value = 0;
            let matrix: Vec<Vec<i32>> = (0..n)
                .map(|_| {
                    (0..n)
                        .map(|_| {
                            value += 2 + 2 * next(4) as i32;
                            value
                        })
                        .collect()
                })
                .collect();
            let target = match layout {
                "hit" => matrix[next(n)][next(n)],
                "miss" => matrix[next(n)][next(n)] + 1,
                _ => matrix[n - 1 - next(1 + n / 5)][next(1 + n / 5)],
            };
            (matrix, target)
        })
        .collect()
}

/// Rešenje koje ništa ne traži: samo primi tabelu i odbaci je. I tako je
/// svedeno odbacivanje sto redova duže od pretrage, pa se posebno izmeri i
/// oduzme od svakog rešenja.
fn only_drop(matrix: Vec<Vec<i32>>, _target: i32) -> bool {
    black_box(&matrix);
    false
}

/// Vreme po pozivu za svako rešenje, u nanosekundama. Pravljenje tabele se
/// ne meri. Sva rešenja u istom krugu dobijaju ista pitanja, odmah jedno za
/// drugim, a oduzima se `only_drop` iz istog tog kruga. Rezultat je medijana
/// krugova.
fn measure(layout: &str, n: usize) -> Vec<f64> {
    // Mnogo poziva po jednom čitanju sata, ali da tabele stanu u keš.
    let size = (40_000 / (n * n)).clamp(4, 500);
    let batches = (1 + 2_000 / size).min(1 + 2_000_000 / (size * n * n)) as u64;
    let solvers: Vec<Solver> = std::iter::once(only_drop as Solver)
        .chain(SOLUTIONS.map(|(_, solve)| solve))
        .collect();
    let mut samples = vec![Vec::new(); SOLUTIONS.len()];
    for round in 0..ROUNDS as u64 {
        let mut spent = vec![Duration::ZERO; solvers.len()];
        for seed in round * batches..(round + 1) * batches {
            for (spent, solve) in spent.iter_mut().zip(&solvers) {
                let batch = in_arena(|| questions(layout, n, size, seed));
                let start = Instant::now();
                for (matrix, target) in batch {
                    black_box(solve(black_box(matrix), black_box(target)));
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
    let mut sections = Vec::new();
    for layout in ["hit", "miss", "corner"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for ((name, _), ns) in SOLUTIONS.iter().zip(measure(layout, n)) {
                println!("{layout:<6} n={n:>4}  {name:<16} {ns:>10.1} ns");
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
