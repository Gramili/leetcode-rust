//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0240_search_a_2d_matrix_2 --example bench`
//!
//! n je duža strana (zadatak dozvoljava do 300). Rasporedi:
//! - `miss`: n × n, broja nema, a put kroz tabelu ide od ugla do ugla;
//! - `hit`: n × n, traži se nasumičan broj iz tabele;
//! - `wide`: 5 × n, broja nema, put od ugla do ugla;
//! - `tall`: n × 5, isto.

use leetcode_0240_search_a_2d_matrix_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/arena.rs"]
mod arena;
use arena::{Arena, in_arena};

#[global_allocator]
static ALLOCATOR: Arena = Arena;

const SIZES: [usize; 6] = [5, 10, 30, 100, 200, 300];
const ROUNDS: usize = 31;

type Question = (Vec<Vec<i32>>, i32);

/// `count` pitanja, svako sa svojom tabelom i svojim traženim brojem. Kad
/// bi se ponavljalo isto, procesor bi grananja naučio napamet.
fn questions(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Question> {
    const SPAN: usize = 1_000_000;
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let (rows, columns) = match layout {
        "wide" => (5, n),
        "tall" => (n, 5),
        _ => (n, n),
    };
    (0..count)
        .map(|_| {
            // Polje je zbir dela za red i dela za kolonu. Oba idu od 0 do
            // SPAN, pa brojevi oko SPAN leže duž cele sporedne dijagonale.
            // Svi su parni, i neparnog sigurno nema.
            let mut side = |len: usize| {
                let mut part: Vec<usize> = (0..len).map(|_| 2 * next(SPAN / 2)).collect();
                part.sort_unstable();
                part
            };
            let (down, right) = (side(rows), side(columns));
            let matrix: Vec<Vec<i32>> = down
                .iter()
                .map(|a| right.iter().map(|b| (a + b) as i32).collect())
                .collect();
            let target = match layout {
                "hit" => matrix[next(rows)][next(columns)],
                _ => (SPAN + 1) as i32,
            };
            (matrix, target)
        })
        .collect()
}

/// Rešenje koje ništa ne traži: samo primi tabelu i odbaci je. Odbacivanje
/// traje koliko i pretraga, pa se posebno izmeri i oduzme od svakog rešenja.
fn only_drop(matrix: Vec<Vec<i32>>, _target: i32) -> bool {
    black_box(&matrix);
    false
}

/// Vreme po pozivu za svako rešenje, u nanosekundama. Pravljenje tabele se
/// ne meri. Sva rešenja u istom krugu dobijaju ista pitanja, odmah jedno za
/// drugim, a oduzima se `only_drop` iz istog tog kruga. Rezultat je medijana
/// krugova.
fn measure(layout: &str, n: usize) -> Vec<f64> {
    let cells = if layout == "wide" || layout == "tall" {
        5 * n
    } else {
        n * n
    };
    // Mnogo poziva po jednom čitanju sata, ali da tabele stanu u keš.
    let size = (40_000 / cells).clamp(4, 500);
    let batches = (1 + 2_000 / size).min(1 + 2_000_000 / (size * cells)) as u64;
    let solvers: Vec<Solution> = std::iter::once(only_drop as Solution)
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
    for layout in ["miss", "hit", "wide", "tall"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for ((name, _), ns) in SOLUTIONS.iter().zip(measure(layout, n)) {
                println!("{layout:<5} n={n:>4}  {name:<12} {ns:>10.1} ns");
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
