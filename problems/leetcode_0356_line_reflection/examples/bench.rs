//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0356_line_reflection --example bench`
//!
//! n je broj tačaka (zadatak dozvoljava do 10.000). Ulazi:
//! - `spread`: simetričan skup, x i y iz celog opsega, pa su redovi kratki;
//! - `rows`: simetričan skup na samo deset visina, x iz celog opsega;
//! - `random`: slučajne tačke, bez ikakve simetrije.
//!
//! Dodatni oblici nisu rešenja sa stranice: `fast_hash` je `hash_set`
//! sa prostim hešom, a `pairs` je `sorted_rows` nad parom (y, x)
//! umesto nad jednim brojem od 64 bita. `first_checked` pre
//! uređivanja proveri prvu tačku, a `only_free` samo oslobodi ulaz.

use leetcode_0356_line_reflection::{SOLUTIONS, Solution, hash_set, sorted_rows};
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const LAYOUTS: [&str; 3] = ["spread", "rows", "random"];
const ROUNDS: usize = 11;
const TOP: i32 = 100_000_000;

fn ends(points: &[Vec<i32>]) -> i32 {
    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);
    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);
    left + right
}

#[derive(Default)]
struct Mix(u64);

impl Hasher for Mix {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, _: &[u8]) {
        unreachable!()
    }
    fn write_u64(&mut self, x: u64) {
        let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        self.0 = h ^ (h >> 29);
    }
}

fn fast_hash(points: Vec<Vec<i32>>) -> bool {
    let sum = ends(&points);
    let key = |x: i32, y: i32| (u64::from(x as u32) << 32) | u64::from(y as u32);
    let seen: HashSet<u64, BuildHasherDefault<Mix>> =
        points.iter().map(|p| key(p[0], p[1])).collect();
    points.iter().all(|p| seen.contains(&key(sum - p[0], p[1])))
}

fn pairs(points: Vec<Vec<i32>>) -> bool {
    let sum = ends(&points);
    let mut sorted: Vec<(i32, i32)> = points.iter().map(|p| (p[1], p[0])).collect();
    sorted.sort_unstable();
    sorted.dedup();
    sorted.chunk_by(|a, b| a.0 == b.0).all(|row| {
        let ends = row.iter().zip(row.iter().rev());
        ends.take(row.len().div_ceil(2))
            .all(|(l, r)| l.1 + r.1 == sum)
    })
}

/// `sorted_rows`, a pre njega običan prolaz samo za prvu tačku.
fn first_checked(points: Vec<Vec<i32>>) -> bool {
    let sum = ends(&points);
    let (x, y) = (sum - points[0][0], points[0][1]);
    points.iter().any(|p| p[0] == x && p[1] == y) && sorted_rows::is_reflected(points)
}

/// Ne radi ništa osim što oslobodi ulaz.
fn only_free(points: Vec<Vec<i32>>) -> bool {
    points.is_empty()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: i32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let any = |r: &mut Random| r.below(2 * TOP + 1) - TOP;
    let mut points: Vec<Vec<i32>> = if layout == "random" {
        (0..n).map(|_| vec![any(random), any(random)]).collect()
    } else {
        // slučajna osa, i zato samo x koji sa obe strane ostaju u opsegu
        let sum = random.below(TOP) - TOP / 2;
        (0..n / 2)
            .flat_map(|_| {
                let x = random.below(TOP) - TOP / 2 + sum / 2;
                let y = match layout {
                    "rows" => random.below(10),
                    _ => any(random),
                };
                [vec![x, y], vec![sum - x, y]]
            })
            .collect()
    };
    for i in (1..points.len()).rev() {
        points.swap(i, random.below(i as i32 + 1) as usize);
    }
    points
}

/// Dodatni oblici moraju da daju isto što i rešenje sa stranice.
fn check_extra() {
    let mut random = Random(77);
    for layout in LAYOUTS {
        for n in [2, 6, 40] {
            for change in [false, true] {
                let mut points = input(layout, n, &mut random);
                if change {
                    points[0][1] += 1;
                }
                let expected = hash_set::is_reflected(points.clone());
                assert_eq!(fast_hash(points.clone()), expected);
                assert_eq!(first_checked(points.clone()), expected);
                assert_eq!(pairs(points), expected);
            }
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji skup.
/// Rešenje dobija skup u vlasništvo, pa u vreme ulazi i oslobađanje svih
/// malih nizova, jednako za sva rešenja; `only_free` meri samo to.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(2, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for points in batch {
                    black_box(solve(black_box(points)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    check_extra();
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra: [(&str, Solution); 4] = [
                ("first_checked", first_checked),
                ("fast_hash", fast_hash),
                ("pairs", pairs),
                ("only_free", only_free),
            ];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
