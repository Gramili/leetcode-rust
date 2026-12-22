//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0276_paint_fence --example bench`
//!
//! Boje su dve, jer samo sa njima ograda sme da bude dugačka: odgovor mora
//! da stane u i32, pa je najduža ona od 43 stuba. Rasporedi ulaza:
//! - `mixed`: n je u svakom pozivu drugo, od 4n/5 do n;
//! - `same`: svaki poziv dobija baš n, pa procesor nauči put napamet.
//!
//! `last_group` i `two_numbers` nisu rešenja sa stranice. Prvo pamti ukupne
//! brojeve za poslednja dva stuba, a drugo umesto cele matrice samo dva
//! broja, jer je svaki njen stepen oblika x * M + y * I.

use leetcode_0276_paint_fence::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 9] = [1, 2, 5, 10, 15, 20, 25, 30, 43];
const CALLS: usize = 4_096;
const ROUNDS: usize = 25;

fn last_group(n: i32, k: i32) -> i32 {
    // pre prvog stuba: jedan način, pa k, pa k * k
    if n == 1 {
        return k;
    }
    let (mut before, mut now) = (k, k * k);
    for _ in 2..n {
        (before, now) = (now, (before + now) * (k - 1));
    }
    now
}

fn two_numbers(n: i32, k: i32) -> i32 {
    let (c, steps) = (k - 1, n - 1);
    let (mut x, mut y) = (0, 1);
    for place in (0..32 - steps.leading_zeros()).rev() {
        // (xM + y)² = x²M² + 2xyM + y², a M² = c(M + 1)
        let square = x * x * c;
        (x, y) = (square + 2 * x * y, square + y * y);
        if (steps >> place) & 1 == 1 {
            (x, y) = (x * c + y, x * c);
        }
    }
    // odgovor je k * (M[0][1] + M[1][1]) puta x, i y sa dijagonale
    k * (x * k + y)
}

fn inputs(layout: &str, size: i32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 11
    };
    (0..CALLS)
        .map(|_| match layout {
            "mixed" => size - (next() % (size as u64 / 5 + 1)) as i32,
            _ => size,
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, inputs: &[i32]) -> f64 {
    // za sporo rešenje je dovoljan deo ulaza
    let start = Instant::now();
    for &n in &inputs[..16] {
        black_box(solve(black_box(n), black_box(2)));
    }
    let once = start.elapsed().as_nanos().max(16) as usize / 16;
    let used = &inputs[..(8_000_000 / once).clamp(32, CALLS)];

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &n in used {
                black_box(solve(black_box(n), black_box(2)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    for n in 1..=43 {
        let expected = SOLUTIONS[1].1(n, 2);
        assert_eq!(last_group(n, 2), expected);
        assert_eq!(two_numbers(n, 2), expected);
    }
    assert_eq!(two_numbers(6, 3), SOLUTIONS[1].1(6, 3));

    let mut sections = Vec::new();
    for layout in ["mixed", "same"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("last_group", last_group as Solution),
                ("two_numbers", two_numbers as Solution),
            ]) {
                // Za 43 stuba bi jedan poziv prošao kroz 1,4 milijarde.
                if name == "brute_force" && size > 25 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<6} n={size:>3}  {name:<14} {ns:>12.1} ns");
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
