//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0302_smallest_rectangle_enclosing_black_pixels --example bench`
//!
//! n je strana kvadratne slike; zadatak dozvoljava do 100. Oblici:
//! - `blob`: oblast koja nasumično raste dok ne zauzme petinu slike;
//! - `dot`: jedno crno polje na nasumičnom mestu;
//! - `thin`: stepenište od ugla do ugla, sa po dva crna polja u redu;
//! - `full`: cela slika je crna.
//!
//! Još dva načina nisu na stranici: `trimmed_scan` traži stranice jednu po
//! jednu od ivice ka unutra, a `walk_out` od datog polja ka spolja, red po
//! red i kolonu po kolonu, umesto binarno.

use leetcode_0302_smallest_rectangle_enclosing_black_pixels::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [5, 10, 30, 100];
const ROUNDS: usize = 15;

type Input = (Vec<Vec<char>>, i32, i32);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn trimmed_scan(image: Vec<Vec<char>>, _: i32, _: i32) -> i32 {
    let black = |row: &Vec<char>| row.contains(&'1');
    let top = image.iter().position(black).unwrap();
    let bottom = image.iter().rposition(black).unwrap();
    let band = &image[top..=bottom];
    let black = |c: &usize| band.iter().any(|row| row[*c] == '1');
    let left = (0..image[0].len()).find(black).unwrap();
    let right = (0..image[0].len()).rfind(black).unwrap();
    ((bottom - top + 1) * (right - left + 1)) as i32
}

fn walk_out(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {
    let (x, y) = (x as usize, y as usize);
    let black = |r: &usize| image[*r].contains(&'1');
    let top = x - (0..x).rev().take_while(black).count();
    let bottom = x + 1 + (x + 1..image.len()).take_while(black).count();
    let band = &image[top..bottom];
    let black = |c: &usize| band.iter().any(|row| row[*c] == '1');
    let left = y - (0..y).rev().take_while(black).count();
    let right = y + 1 + (y + 1..image[0].len()).take_while(black).count();
    ((bottom - top) * (right - left)) as i32
}

fn gallop(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {
    // Koliko se koraka od datog polja uslov održi: korak se udvostručuje dok
    // prolazi, a ostatak se nađe polovljenjem.
    fn reach(limit: usize, holds: impl Fn(usize) -> bool) -> usize {
        let (mut good, mut step) = (0, 1);
        while good + step <= limit && holds(good + step) {
            good += step;
            step *= 2;
        }
        let mut bad = (good + step).min(limit + 1);
        while bad - good > 1 {
            let middle = good + (bad - good) / 2;
            if holds(middle) {
                good = middle;
            } else {
                bad = middle;
            }
        }
        good
    }
    let (x, y) = (x as usize, y as usize);
    let row_has = |r: usize| image[r].contains(&'1');
    let top = x - reach(x, |d| row_has(x - d));
    let bottom = x + 1 + reach(image.len() - 1 - x, |d| row_has(x + d));
    let band = &image[top..bottom];
    let col_has = |c: usize| band.iter().any(|row| row[c] == '1');
    let left = y - reach(y, |d| col_has(y - d));
    let right = y + 1 + reach(image[0].len() - 1 - y, |d| col_has(y + d));
    ((bottom - top) * (right - left)) as i32
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let mut image = vec![vec!['0'; n]; n];
    let start = (random.below(n), random.below(n));
    let mut black = vec![start];
    match layout {
        "blob" => {
            image[start.0][start.1] = '1';
            while black.len() < (n * n / 5).max(1) {
                let (r, c) = black[random.below(black.len())];
                let (r, c) = match random.below(4) {
                    0 => (r + 1, c),
                    1 => (r, c + 1),
                    2 => (r.max(1) - 1, c),
                    _ => (r, c.max(1) - 1),
                };
                if r < n && c < n && image[r][c] == '0' {
                    image[r][c] = '1';
                    black.push((r, c));
                }
            }
        }
        "dot" => image[start.0][start.1] = '1',
        _ => {
            black.clear();
            for (r, row) in image.iter_mut().enumerate() {
                for (c, pixel) in row.iter_mut().enumerate() {
                    if layout == "full" || r == c || r == c + 1 {
                        *pixel = '1';
                        black.push((r, c));
                    }
                }
            }
        }
    }
    // Dato polje je bilo koje crno, a ne ono od kog je oblast rasla.
    let (x, y) = black[random.below(black.len())];
    (image, x as i32, y as i32)
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik slike, pa se
/// kopije prave van merenja, a njihovo oslobađanje je svima u merenju.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (image, x, y) in batch {
                    black_box(solve(black_box(image), x, y));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Samo oslobađanje ulaza, da se vidi koliko toga ulazi u svako merenje.
fn only_drop(image: Vec<Vec<char>>, x: i32, _: i32) -> i32 {
    black_box(&image);
    x
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["blob", "dot", "thin", "full"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 512.min(1 + 1_000_000 / (n * n));
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("trimmed_scan", trimmed_scan as Solver),
                ("walk_out", walk_out as Solver),
                ("gallop", gallop as Solver),
                ("only_drop", only_drop as Solver),
            ]) {
                let ns = measure(solve, &inputs);
                println!("{layout:<5} n={n:>4}  {name:<13} {ns:>10.1} ns");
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
