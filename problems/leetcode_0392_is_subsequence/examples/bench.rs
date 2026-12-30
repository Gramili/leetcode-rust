//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0392_is_subsequence --example bench`
//!
//! n je dužina teksta t (zadatak dozvoljava do 10.000), a s ima n / 10
//! slova, najmanje 3 i najviše 100. Slova su slučajna. Rasporedi:
//! `spread` uzima slova za s ravnomerno iz celog t, `early` iz njegovog
//! početka, a `missing` je `spread` čije se poslednje slovo u t ne javlja.
//! U ta tri se meri jedan poziv, sa oslobađanjem ulaza.
//!
//! `many` je 1.000 različitih s nad istim t: priprema i sva pitanja zajedno,
//! u modulu `many`. Pola pitanja je `spread`, a pola `missing`. Odeljak
//! `questions` meri isto za t od 10.000 slova, a n je tu broj pitanja.
//!
//! `str_find` je `two_pointers` koji slovo traži metodom `str::find`.

use leetcode_0392_is_subsequence::{SOLUTIONS, Solution, many};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const QUESTIONS: [usize; 6] = [1, 10, 30, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn str_find(s: String, t: String) -> bool {
    let mut rest = t.as_str();
    for letter in s.chars() {
        let Some(skipped) = rest.find(letter) else {
            return false;
        };
        rest = &rest[skipped + 1..];
    }
    true
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// Tekst t: slova od a do y. Slovo z je ono koje se nikad ne javlja.
    fn text(&mut self, n: usize) -> Vec<u8> {
        (0..n).map(|_| b'a' + self.below(25) as u8).collect()
    }

    /// Slova iz t, po jedno iz svakog od jednakih delova, pa je s uvek u t.
    fn word(&mut self, t: &[u8], layout: &str) -> Vec<u8> {
        let m = (t.len() / 10).clamp(3, 100);
        // `early`: svi delovi zajedno su samo početak teksta
        let part = if layout == "early" {
            (t.len() / m).min(3)
        } else {
            t.len() / m
        };
        let mut s: Vec<u8> = (0..m).map(|k| t[k * part + self.below(part)]).collect();
        if layout == "missing" {
            s[m - 1] = b'z';
        }
        s
    }
}

fn median(mut round: impl FnMut() -> f64) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS).map(|_| round()).collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Jedan poziv, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (100_000 / n).clamp(1, 1_000);
    median(|| {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < Duration::from_millis(2) {
            let inputs: Vec<(String, String)> = (0..batch)
                .map(|_| {
                    let t = random.text(n);
                    let s = random.word(&t, layout);
                    let as_text = |v| String::from_utf8(v).unwrap();
                    (as_text(s), as_text(t))
                })
                .collect();
            let start = Instant::now();
            for (s, t) in inputs {
                black_box(solve(black_box(s), black_box(t)));
            }
            spent += start.elapsed();
            calls += batch;
        }
        spent.as_nanos() as f64 / calls as f64
    })
}

/// Priprema za t i odgovori na sva pitanja; vraća broj potvrdnih.
fn answer_all(name: &str, t: &[u8], questions: &[Vec<u8>]) -> usize {
    match name {
        "two_pointers" => questions
            .iter()
            .filter(|s| many::two_pointers(t, s))
            .count(),
        "next_table" => {
            let next = many::NextTable::new(t);
            questions.iter().filter(|s| next.contains(s)).count()
        }
        "positions" => {
            let places = many::Positions::new(t);
            questions.iter().filter(|s| places.contains(s)).count()
        }
        _ => unreachable!("{name}"),
    }
}

/// Ukupno vreme za sva pitanja, u nanosekundama.
fn measure_many(name: &str, n: usize, questions: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    median(|| {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < Duration::from_millis(1) {
            let t = random.text(n);
            let asked: Vec<Vec<u8>> = (0..questions)
                .map(|k| random.word(&t, ["spread", "missing"][k % 2]))
                .collect();
            let start = Instant::now();
            let yes = answer_all(name, black_box(&t), black_box(&asked));
            spent += start.elapsed();
            assert_eq!(yes, questions.div_ceil(2));
            calls += 1;
        }
        spent.as_nanos() as f64 / f64::from(calls)
    })
}

fn main() {
    let mut sections = Vec::new();
    let mut write = |section: &str, rows: Vec<(usize, Vec<(&str, f64)>)>| {
        let rows: Vec<String> = rows
            .iter()
            .map(|(n, times)| {
                let mut fields = vec![format!("\"n\": {n}")];
                for (name, ns) in times {
                    println!("{section:<9} n={n:>6}  {name:<12} {ns:>13.1} ns");
                    fields.push(format!("\"{name}\": {ns:.1}"));
                }
                format!("    {{{}}}", fields.join(", "))
            })
            .collect();
        sections.push(format!("  \"{section}\": [\n{}\n  ]", rows.join(",\n")));
    };
    for layout in ["spread", "early", "missing"] {
        let all = SOLUTIONS
            .into_iter()
            .chain([("str_find", str_find as Solution)]);
        let row = |n| {
            all.clone()
                .map(|(name, f)| (name, measure(f, layout, n)))
                .collect()
        };
        write(layout, SIZES.map(|n| (n, row(n))).to_vec());
    }
    let row = |n, q| {
        SOLUTIONS
            .map(|(name, _)| (name, measure_many(name, n, q)))
            .to_vec()
    };
    write("many", SIZES.map(|n| (n, row(n, 1_000))).to_vec());
    write("questions", QUESTIONS.map(|q| (q, row(10_000, q))).to_vec());

    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
