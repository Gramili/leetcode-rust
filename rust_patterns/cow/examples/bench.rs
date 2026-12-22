//! Sređivanje n komentara od oko 40 znakova, sa tri udela onih koji se menjaju.
//! Svaki krug dobija drugi od 16 spiskova, da se raspored ne nauči napamet.
//! `cargo run --release -p pat_cow --example bench`

use pat_cow::{always, buffer, cow};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
const SETS: usize = 16;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po pozivu, u nanosekundama. Poziv dobija redni broj spiska.
fn measure(mut call: impl FnMut(usize)) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut calls = SETS;
            loop {
                let start = Instant::now();
                for i in 0..calls {
                    call(i % SETS);
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / calls as f64;
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Mali generator slučajnih brojeva (xorshift).
fn next(seed: &mut u64) -> u64 {
    *seed ^= *seed << 13;
    *seed ^= *seed >> 7;
    *seed ^= *seed << 17;
    *seed
}

/// Komentar od 30 do 49 slova; u `percent` odsto jedan znak je `<`.
fn comment(seed: &mut u64, percent: u64) -> String {
    let len = 30 + next(seed) % 20;
    let special = (next(seed) % 100 < percent).then(|| next(seed) % len);
    (0..len)
        .map(|i| {
            if Some(i) == special {
                '<'
            } else {
                char::from(b'a' + (next(seed) % 26) as u8)
            }
        })
        .collect()
}

fn main() {
    let mut sections = Vec::new();
    for (layout, percent) in [("cisti", 0), ("retko", 5), ("svi", 100)] {
        let mut rows = Vec::new();
        for n in [10, 100, 1_000, 10_000] {
            let mut seed = 7;
            let sets: Vec<Vec<String>> = (0..SETS)
                .map(|_| (0..n).map(|_| comment(&mut seed, percent)).collect())
                .collect();
            let a = measure(|i| {
                black_box(always::escape_all(black_box(&sets[i])));
            });
            let c = measure(|i| {
                black_box(cow::escape_all(black_box(&sets[i])));
            });
            let b = measure(|i| {
                black_box(buffer::page(black_box(&sets[i])));
            });
            println!("{layout:<6} n={n:>6}  always {a:>11.1}  cow {c:>11.1}  buffer {b:>11.1}");
            rows.push(format!(
                "    {{\"n\": {n}, \"always\": {a:.1}, \"cow\": {c:.1}, \"buffer\": {b:.1}}}"
            ));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
