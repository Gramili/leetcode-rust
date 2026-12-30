//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0478_generate_random_point_in_a_circle --example bench`
//!
//! n je broj traženih tačaka (zadatak dozvoljava do 30.000), a vreme je za
//! sve zajedno. Rasporedi: `vec` su rešenja kakva jesu, gde svaka tačka pravi
//! nov `Vec`. `plain` je isti račun sa rezultatom u `(f64, f64)`, bez
//! zauzimanja memorije: vidi se cena samog izbora tačke.

use leetcode_0478_generate_random_point_in_a_circle::{angle_root, rejection, square_to_disc};
use std::f64::consts::{FRAC_PI_2, FRAC_PI_4, TAU};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 30_000];
const ROUNDS: usize = 15;

/// Medijana za n tačaka, u nanosekundama. Generator se nastavlja, pa su
/// tačke u svakom krugu drugačije.
fn measure(mut run: impl FnMut(usize) -> f64, n: usize) -> f64 {
    let batch = (20_000 / n).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for _ in 0..batch {
                    black_box(run(black_box(n)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

struct Units(u64);

impl Units {
    #[inline(always)]
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^= z >> 31;
        (z >> 11) as f64 / (1_u64 << 53) as f64
    }
}

const CIRCLE: (f64, f64, f64) = (2.0, 1.0, -1.0);

fn plain_rejection(units: &mut Units) -> (f64, f64) {
    let (r, cx, cy) = black_box(CIRCLE);
    loop {
        let (x, y) = (2.0 * units.next() - 1.0, 2.0 * units.next() - 1.0);
        if x * x + y * y <= 1.0 {
            return (cx + r * x, cy + r * y);
        }
    }
}

fn plain_root(units: &mut Units) -> (f64, f64) {
    let (r, cx, cy) = black_box(CIRCLE);
    let distance = r * units.next().sqrt();
    let (sin, cos) = (TAU * units.next()).sin_cos();
    (cx + distance * cos, cy + distance * sin)
}

fn plain_disc(units: &mut Units) -> (f64, f64) {
    let (r, cx, cy) = black_box(CIRCLE);
    let (a, b) = (2.0 * units.next() - 1.0, 2.0 * units.next() - 1.0);
    let (distance, angle) = if a.abs() > b.abs() {
        (a, FRAC_PI_4 * (b / a))
    } else if b != 0.0 {
        (b, FRAC_PI_2 - FRAC_PI_4 * (a / b))
    } else {
        (0.0, 0.0)
    };
    let (sin, cos) = angle.sin_cos();
    (cx + r * distance * cos, cy + r * distance * sin)
}

macro_rules! real {
    ($module:ident, $n:expr) => {{
        let (r, x, y) = black_box(CIRCLE);
        let circle = $module::Solution::with_seed(r, x, y, 0x2545_F491_4F6C_DD1D);
        let mut sum = |n: usize| {
            (0..n).fold(0.0, |sum, _| {
                let point = black_box(circle.rand_point());
                sum + point[0] + point[1]
            })
        };
        measure(&mut sum, $n)
    }};
}

fn plain(point: fn(&mut Units) -> (f64, f64), n: usize) -> f64 {
    let mut units = Units(0x2545_F491_4F6C_DD1D);
    measure(
        |n| {
            (0..n).fold(0.0, |sum, _| {
                let (x, y) = black_box(point(&mut units));
                sum + x + y
            })
        },
        n,
    )
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["vec", "plain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let row = match layout {
                "vec" => [
                    ("rejection", real!(rejection, n)),
                    ("angle_root", real!(angle_root, n)),
                    ("square_to_disc", real!(square_to_disc, n)),
                ],
                _ => [
                    ("rejection", plain(plain_rejection, n)),
                    ("angle_root", plain(plain_root, n)),
                    ("square_to_disc", plain(plain_disc, n)),
                ],
            };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, ns) in row {
                println!("{layout:<6} n={n:>7}  {name:<15} {ns:>13.1} ns");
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
