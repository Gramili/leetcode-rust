//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0089_gray_code --example bench`
//!
//! Ulaz je samo broj bitova `n`, pa postoji jedan raspored.

use leetcode_0089_gray_code::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 9] = [1, 2, 4, 6, 8, 10, 12, 14, 16];
const ROUNDS: usize = 25;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se meri.
fn measure(solve: Solver, n: i32) -> f64 {
    // Mnogo poziva po jednom čitanju sata, a ukupno oko istog posla.
    let calls = (2_000_000 >> n).clamp(20, 50_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for _ in 0..calls {
                black_box(solve(black_box(n)));
            }
            start.elapsed().as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Veliki blokovi bi inače išli pravo od sistema i vraćali mu se posle
    // svakog poziva, pa bi se merile strane memorije, a ne rešenja.
    let name = "MALLOC_MMAP_THRESHOLD_";
    if std::env::var(name).is_err() {
        let program = std::env::current_exe().expect("putanja programa");
        let status = std::process::Command::new(program)
            .env(name, "1000000000")
            .env("MALLOC_TRIM_THRESHOLD_", "1000000000")
            .status()
            .expect("novi proces");
        std::process::exit(status.code().unwrap_or(1));
    }

    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = measure(solve, n);
            println!("n={n:>3}  {name:<15} {ns:>12.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"any\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
