//! Meri spisak, uređen niz i interval tree, i upisuje `bench.json`.
//! `cargo run --release -p ds_interval_tree --example bench`
//!
//! Termini su sa svakih u proseku 10 minuta po jedan, a traju 1 do 30 minuta,
//! i stižu izmešani. Broj je vreme po jednoj operaciji:
//! - `mesano`: naizmenično nov termin i pitanje od 30 minuta;
//! - `kratki`: samo pitanja od 30 minuta;
//! - `dugacak`: isto, ali jedan termin sa početka traje do samog kraja;
//! - `sirok`: pitanje obuhvata polovinu svih termina.

use ds_interval_tree::{Overlaps, scan, sorted, tree};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 4] = ["mesano", "kratki", "dugacak", "sirok"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn below(&mut self, n: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % u64::from(n)) as u32
    }
    fn term(&mut self, span: u32) -> (u32, u32) {
        let start = self.below(span);
        (start, start + 1 + self.below(30))
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi ulaz i ne meri se, a
/// ni oslobađanje. Ulaza u krugu ima onoliko da krug traje bar `ROUND`, pa je
/// sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let mut inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &mut inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se tri puta, a duži od sekunde jednom.
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run<T: Overlaps>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let span = n as u32 * 10;
    let mut terms: Vec<_> = (0..n).map(|_| random.term(span)).collect();
    if layout == "dugacak" {
        terms[n / 2] = (0, span + 60);
    }
    let mut all = T::from_list(terms);
    if layout == "mesano" {
        // Struktura usput raste, najviše za četvrtinu (n = 100), a od 1.000
        // naviše za desetinu ili manje.
        let pairs = (n / 10).clamp(25, 500);
        let play = |all: &mut T, script: &[((u32, u32), u32)]| {
            for &(term, from) in script {
                all.add(term);
                black_box(all.overlapping(from, from + 30));
            }
        };
        let script = |random: &mut Random| -> Vec<_> {
            (0..pairs)
                .map(|_| (random.term(span), random.below(span)))
                .collect()
        };
        let round = if n > 100_000 {
            // Ista struktura za sve krugove: rast je zanemarljiv, a pravljenje
            // iznova bi trajalo mnogo duže od merenja.
            measure(|| script(&mut random), |script| play(&mut all, script))
        } else {
            measure(
                || {
                    let list = (0..n).map(|_| random.term(span)).collect();
                    (T::from_list(list), script(&mut random))
                },
                |(all, script)| play(all, script),
            )
        };
        return round / (2 * pairs) as f64;
    }
    let wide = if layout == "sirok" { span / 2 } else { 30 };
    let asks = if n >= 100_000 { 20 } else { 200 };
    measure(
        || -> Vec<u32> { (0..asks).map(|_| random.below(span - wide + 1)).collect() },
        |asks| {
            for &mut from in asks {
                black_box(all.overlapping(from, from + wide));
            }
        },
    ) / asks as f64
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("scan", run::<scan::Terms>),
        ("sorted", run::<sorted::Terms>),
        ("tree", run::<tree::Terms>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
