//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0385_mini_parser --example bench`
//!
//! n je najveća dužina teksta (zadatak dozvoljava do 50.000 znakova).
//! Tri rasporeda:
//! - `random`: na svakom nivou brojevi i spiskovi izmešani, nasumično;
//! - `flat`: jedan spisak brojeva, bez unutrašnjih;
//! - `deep`: same zagrade, jedna u drugoj, dubine n / 2.
//!
//! `digits` nije rešenje sa stranice, nego `open_stack` koji brojeve čita
//! cifru po cifru, bez `parse`.
//!
//! Vreme je samo za pravljenje stavke. Rezultat se oslobađa posle merenja,
//! i to bez rekurzije, jer je najdublji dubok 25.000 nivoa.

use leetcode_0385_mini_parser::{SOLUTIONS, Solver, dismantle};
use leetcode_types::NestedInteger;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    /// Broj sa jednom do sedam cifara, svaki drugi sa minusom.
    fn number(&mut self) -> String {
        let size = 10_usize.pow(self.below(7) as u32);
        let value = self.below(size) as i64;
        (if self.below(2) == 0 { value } else { -value }).to_string()
    }
}

/// Tekst jednog spiska, dugačak najviše n znakova.
fn input(layout: &str, n: usize, random: &mut Random) -> String {
    if layout == "deep" {
        return "[".repeat(n / 2) + &"]".repeat(n / 2);
    }
    let mut text = String::from("[");
    let mut open = 1;
    loop {
        let kind = if layout == "flat" { 0 } else { random.below(8) };
        // Otvara se i zatvara podjednako često.
        let mut next = match kind {
            4 | 5 => "[".to_string(),
            6 | 7 if open > 1 => "]".to_string(),
            _ => random.number(),
        };
        if next != "]" && !text.ends_with('[') {
            next.insert(0, ',');
        }
        // Mora da ostane mesta za zagrade koje treba zatvoriti, i za onu
        // koja se možda upravo otvara.
        if text.len() + next.len() + open + 1 > n {
            return text + &"]".repeat(open);
        }
        match next.as_bytes()[next.len() - 1] {
            b'[' => open += 1,
            b']' => open -= 1,
            _ => {}
        }
        text += &next;
    }
}

/// `open_stack` koji cifre sabira sam, umesto da zove `parse`.
fn digits(s: String) -> NestedInteger {
    let bytes = s.as_bytes();
    // Spiskovi oko tekućeg, započeti a nezavršeni; najbliži je na vrhu.
    let mut outer: Vec<Vec<NestedInteger>> = Vec::new();
    // Stavke spiska koji se upravo čita. Na početku je to pomoćni spisak
    // oko celog teksta, i u njemu će na kraju biti tačno jedna stavka.
    let mut current = Vec::new();
    let mut at = 0;
    while at < bytes.len() {
        match bytes[at] {
            b'[' => {
                // Započeti ide na stek, a tekući je opet prazan.
                outer.push(std::mem::take(&mut current));
                at += 1;
            }
            b']' => {
                // Vrati se u spoljni, i u njega dodaj upravo završeni.
                let around = outer.pop().unwrap();
                let done = std::mem::replace(&mut current, around);
                current.push(NestedInteger::List(done));
                at += 1;
            }
            b',' => at += 1,
            _ => {
                let negative = bytes[at] == b'-';
                at += usize::from(negative);
                let mut value = 0;
                while at < bytes.len() && bytes[at].is_ascii_digit() {
                    value = value * 10 + i32::from(bytes[at] - b'0');
                    at += 1;
                }
                let number = if negative { -value } else { value };
                current.push(NestedInteger::Int(number));
            }
        }
    }
    current.pop().unwrap()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv dobija drugačiji tekst, da procesor ne bi naučio napamet
    // kuda grananja idu.
    let size = 500.min(1 + 50_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for text in batch {
                    results.push(solve(black_box(text)));
                }
                spent += start.elapsed();
                calls += size as u32;
                for item in results {
                    let depth = dismantle(item);
                    assert!(layout != "deep" || depth == n / 2);
                }
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "flat", "deep"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("digits", digits as Solver)]) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || {
                    // Rekurzivna rešenja za 25.000 nivoa ne smeju da zavise
                    // od toga koliko stack-a ima glavna nit.
                    std::thread::Builder::new()
                        .stack_size(64 << 20)
                        .spawn(move || measure(solve, layout, n))
                        .expect("nit")
                        .join()
                        .expect("merenje")
                });
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>12.1} ns");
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
