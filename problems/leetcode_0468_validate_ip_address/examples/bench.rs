//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0468_validate_ip_address --example bench`
//!
//! `n` je dužina teksta:
//! - `v4`: ispravne IPv4 adrese (7 do 15 znakova);
//! - `v6`: ispravne IPv6 adrese (15 do 39 znakova);
//! - `late`: IPv6 dužina, a poslednji znak je `g`;
//! - `digits`: same cifre, bez ijednog razdvajača.

use leetcode_0468_validate_ip_address::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const LAYOUTS: [(&str, &[usize]); 4] = [
    ("v4", &[7, 9, 11, 13, 15]),
    ("v6", &[15, 23, 31, 39]),
    ("late", &[15, 23, 31, 39]),
    ("digits", &[15, 39, 100, 1000, 10_000]),
];
const ROUNDS: usize = 15;

/// Različiti ulazi. Kad bi se ponavljao isti, procesor bi grananja naučio
/// napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ seed.wrapping_mul(0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    /// Dužine delova: svaki ima bar jedan znak, a višak se podeli nasumično.
    fn widths(
        parts: usize,
        most: usize,
        n: usize,
        next: &mut impl FnMut(usize) -> usize,
    ) -> Vec<usize> {
        let mut widths = vec![1; parts];
        let mut left = n - (2 * parts - 1);
        while left > 0 {
            let at = next(parts);
            if widths[at] < most {
                widths[at] += 1;
                left -= 1;
            }
        }
        widths
    }
    (0..count)
        .map(|_| match layout {
            "v4" => {
                let parts: Vec<_> = widths(4, 3, n, &mut next)
                    .into_iter()
                    .map(|width| match width {
                        1 => next(10),
                        2 => 10 + next(90),
                        _ => 100 + next(156),
                    })
                    .map(|value| value.to_string())
                    .collect();
                parts.join(".")
            }
            "digits" => (0..n).map(|_| char::from(b'0' + next(10) as u8)).collect(),
            _ => {
                let parts: Vec<_> = widths(8, 4, n, &mut next)
                    .into_iter()
                    .map(|width| format!("{:0width$x}", next(1 << (4 * width))))
                    .collect();
                let mut text = parts.join(":");
                if layout == "late" {
                    text.pop();
                    text.push('g');
                }
                text
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let (count, repeats) = if n > 100 { (40, 20) } else { (300, 40) };
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut spent = Duration::ZERO;
            for _ in 0..repeats {
                seed += 1;
                let batch = inputs(layout, n, count, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
                    }
                    start.elapsed()
                });
            }
            spent.as_nanos() as f64 / (repeats * count) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for (layout, sizes) in LAYOUTS {
        let mut rows = Vec::new();
        for &n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>9.1} ns");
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
