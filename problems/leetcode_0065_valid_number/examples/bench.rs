//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0065_valid_number --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina teksta, a zadatak dozvoljava do 20:
//! - `valid`: ispravni brojevi svih oblika;
//! - `late`: ispravan broj sa greškom u poslednjem znaku;
//! - `junk`: slučajni znakovi, pa se greška obično vidi odmah.

use leetcode_0065_valid_number::{SOLUTIONS, Solver, state_table};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [2, 4, 6, 10, 15, 20];
const ROUNDS: usize = 21;
/// Toliko tekstova staje u najbrži deo keša, a jedno čitanje sata se ne vidi.
const BATCH: usize = 300;

/// `BATCH` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, seed: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..BATCH)
        .map(|_| {
            loop {
                if layout == "junk" {
                    let letter = |_| char::from(b"0123456789+-.eEabcxyz"[next(21)]);
                    break (0..n).map(letter).collect();
                }
                // Ispravan broj: cifre, pa na slučajna mesta znak, tačka i e.
                let mut text: Vec<u8> = (0..n).map(|_| b'0' + next(10) as u8).collect();
                let mut power = n;
                if n > 3 && next(2) == 0 {
                    power = 1 + next(n - 2);
                    text[power] = b"eE"[next(2)];
                    if power + 2 < n && next(2) == 0 {
                        text[power + 1] = b"+-"[next(2)];
                    }
                }
                if next(2) == 0 {
                    text[0] = b"+-"[next(2)];
                }
                if next(3) > 0 {
                    text[next(power)] = b'.';
                }
                if layout == "late" {
                    text[n - 1] = b"+-.ex"[next(5)];
                }
                // Retki neispravni sklopovi, kao "+.e1", prave se ponovo.
                let text = String::from_utf8(text).unwrap();
                let wanted = if layout == "late" { n - 1 } else { n };
                let good = state_table::is_number(text[..wanted].to_string());
                if good && state_table::is_number(text.clone()) == (layout == "valid") {
                    break text;
                }
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut spent = Duration::ZERO;
            for _ in 0..60 {
                seed += 1;
                let batch = inputs(layout, n, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
                    }
                    start.elapsed()
                });
            }
            spent.as_nanos() as f64 / (60 * BATCH) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["valid", "late", "junk"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>9.1} ns");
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
