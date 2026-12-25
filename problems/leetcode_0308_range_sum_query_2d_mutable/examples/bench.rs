//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0308_range_sum_query_2d_mutable --example bench`
//!
//! n je strana kvadratne tabele. Broj je vreme po jednom pozivu, a mesta i
//! uglovi su nasumični, pa pravougaonik u proseku ima trećinu redova i
//! trećinu kolona. Pravljenje strukture se ne meri.
//! - `half`: naizmenično jedna izmena i jedan zbir;
//! - `reads`: jedna izmena na 99 zbirova;
//! - `writes`: jedan zbir na 99 izmena.
//!
//! `columns` nije rešenje sa stranice: to je `rows` okrenut za 90 stepeni.

use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

// Rešenja se prevode zajedno sa merenjem, da se pozivi isto ugrade.
#[path = "../src/corner.rs"]
mod corner;
#[path = "../src/fenwick.rs"]
mod fenwick;
#[path = "../src/plain.rs"]
mod plain;
#[path = "../src/rows.rs"]
mod rows;

/// Zbirovi od vrha svake kolone: izmena ide niz redove, a zbir duž dva reda.
mod columns {
    pub struct NumMatrix {
        above: Vec<Vec<i32>>,
    }

    impl NumMatrix {
        pub fn new(matrix: Vec<Vec<i32>>) -> Self {
            let mut above = vec![vec![0; matrix[0].len()]];
            for row in &matrix {
                let last = &above[above.len() - 1];
                let next = last.iter().zip(row).map(|(sum, x)| sum + x).collect();
                above.push(next);
            }
            NumMatrix { above }
        }

        pub fn update(&mut self, row: i32, col: i32, val: i32) {
            let (r, c) = (row as usize, col as usize);
            let delta = val - (self.above[r + 1][c] - self.above[r][c]);
            for sums in &mut self.above[r + 1..] {
                sums[c] += delta;
            }
        }
        pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
            let columns = col1 as usize..col2 as usize + 1;
            let bottom: i32 = self.above[row2 as usize + 1][columns.clone()].iter().sum();
            let top: i32 = self.above[row1 as usize][columns].iter().sum();
            bottom - top
        }
    }
}

const SIZES: [usize; 6] = [10, 50, 100, 200, 500, 1_000];
const LAYOUTS: [&str; 3] = ["half", "reads", "writes"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi pozive za ceo krug i
/// ne meri se. Broj spiskova se udvostručuje dok krug ne traje bar `ROUND`,
/// pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se samo tri puta.
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Da li je korak izmena: naizmenično, jedna na sto, ili sve osim jedne na sto.
fn is_update(layout: &str, step: usize) -> bool {
    match layout {
        "half" => step.is_multiple_of(2),
        "reads" => step.is_multiple_of(100),
        _ => !step.is_multiple_of(100),
    }
}

type Runner = fn(&str, usize) -> f64;

enum Step {
    Update(i32, i32, i32),
    Sum(i32, i32, i32, i32),
}

macro_rules! runner {
    ($module:ident) => {{
        fn run(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let mut value = |limit: usize| random.below(limit) as i32;
            let matrix = (0..n)
                .map(|_| (0..n).map(|_| value(2_001) - 1_000).collect())
                .collect();
            let mut table = $module::NumMatrix::new(matrix);
            let script = || -> Vec<Step> {
                (0..1_000)
                    .map(|step| {
                        let (a, b) = (value(n), value(n));
                        if is_update(layout, step) {
                            return Step::Update(a, b, value(2_001) - 1_000);
                        }
                        let (c, d) = (value(n), value(n));
                        Step::Sum(a.min(c), b.min(d), a.max(c), b.max(d))
                    })
                    .collect()
            };
            measure(script, |script| {
                for step in script {
                    match *step {
                        Step::Update(r, c, val) => table.update(r, c, val),
                        Step::Sum(r1, c1, r2, c2) => {
                            black_box(table.sum_region(r1, c1, r2, c2));
                        }
                    }
                }
            }) / 1_000.0
        }
        (stringify!($module), run as Runner)
    }};
}

fn main() {
    let kinds = [
        runner!(plain),
        runner!(corner),
        runner!(rows),
        runner!(fenwick),
        runner!(columns),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                // Svako merenje kreće od čiste memorije.
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || run(layout, n));
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            println!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("upis bench.json");
}
