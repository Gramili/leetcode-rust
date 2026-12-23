//! Meri pretragu bez pripreme, indeks trojki i dva pravljenja uređenog niza
//! završetaka, i upisuje `bench.json`.
//! `cargo run --release -p ds_suffix_array --example bench`
//!
//! Tekst su izmišljene reči, česte mnogo češće od retkih; n je broj bajtova.
//! - `retka`: isečak od 12 bajtova sa nasumičnog mesta, po pitanju;
//! - `nema`: reč od 12 slova koje u tekstu nema, po pitanju;
//! - `cesta`: najčešća reč, po pitanju;
//! - `pravljenje`: priprema za pitanja, po bajtu teksta;
//! - `isti_znak`: priprema za tekst od samih istih slova, po bajtu.

use ds_suffix_array::{Search, scan, sorted, suffix_array, trigrams};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 5] = ["retka", "nema", "cesta", "pravljenje", "isti_znak"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 11
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
    /// Reč od jednog do četiri sloga.
    fn word(&mut self) -> String {
        const FIRST: &[u8] = b"bcdfghjklmnprstvz";
        (0..1 + self.below(4))
            .flat_map(|_| {
                let open = FIRST[self.below(FIRST.len())];
                [open, b"aeiou"[self.below(5)]]
            })
            .map(char::from)
            .collect()
    }
    /// Tekst od tačno n bajtova, od 5.000 različitih reči, sa oko Zipfovom
    /// raspodelom, i njegova najčešća reč.
    fn text(&mut self, n: usize) -> (String, String) {
        let words: Vec<String> = (0..5_000).map(|_| self.word()).collect();
        let mut text = String::with_capacity(n + 16);
        while text.len() < n {
            let part = self.next() as f64 / (1u64 << 53) as f64;
            text.push_str(&words[(5_000f64.powf(part) as usize).min(5_000) - 1]);
            text.push(' ');
        }
        text.truncate(n);
        (text, words[0].clone())
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi ulaz i ne meri se, a
/// ni oslobađanje rezultata. Krug traje bar `ROUND`, pa je sat pročitan samo
/// dvaput po krugu.
fn measure<I, O>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(I) -> O) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let mut kept = Vec::with_capacity(times);
        let start = Instant::now();
        for input in inputs {
            kept.push(work(input));
        }
        let spent = start.elapsed();
        drop(black_box(kept));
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

fn run<S: Search>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let (mut text, common) = random.text(n);
    if layout == "isti_znak" {
        text = "a".repeat(n);
    }
    if ["pravljenje", "isti_znak"].contains(&layout) {
        return measure(|| (), |()| S::make(black_box(&text))) / n as f64;
    }
    let index = S::make(&text);
    let ask = || match layout {
        "retka" => {
            let at = random.below(n - 12);
            text[at..at + 12].to_string()
        }
        // Slovo q se u tekstu ne javlja, ali je tek na kraju reči.
        "nema" => {
            let at = random.below(n - 12);
            format!("{}q", &text[at..at + 11])
        }
        _ => common.clone(),
    };
    measure(ask, |word| index.places(&word))
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje i najveći tekst od istih slova do kog još ima smisla.
    let kinds: [(&str, Runner, usize); 4] = [
        ("scan", run::<scan::Text>, ALL),
        ("trigrams", run::<trigrams::Text>, ALL),
        ("sorted", run::<sorted::Text>, 100_000),
        ("suffix_array", run::<suffix_array::Text>, ALL),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, limit) in &kinds {
                if layout == "isti_znak" && n > *limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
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
