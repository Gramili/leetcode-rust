//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0394_decode_string --example bench`
//!
//! n je dužina izlaza (zadatak dozvoljava do 100.000), a zapis uvek ima
//! najviše 30 znakova. Rasporedi:
//! - `mixed`: slova, brojevi i zagrade nasumično, izlaz je najviše n;
//! - `words`: deset slova koja se ponavljaju, u jednoj ili dve zagrade;
//! - `letter`: samo jedno slovo, pa je najmanji komad dug jedan znak;
//! - `ones`: koliko staje zagrada `1[...]` oko teksta, dakle dubina koja
//!   ništa ne ponavlja.
//!
//! Polja `plain_...` u prvom redu su za zapis od 30 slova bez zagrada.
//!
//! Tri oblika nisu na stranici: `one_simple` je `one_output` bez
//! udvostručavanja (komad po komad), `one_bytes` je `one_output` koji
//! skuplja bajtove, pa ih na kraju proverava `String::from_utf8`, a
//! `stack_repeat` je `stack` koji ponovljen tekst prvo napravi pomoću
//! `repeat`.

use leetcode_0394_decode_string::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn letters(&mut self, count: usize) -> String {
        (0..count)
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }

    /// Zapis čiji izlaz ima najviše `room` znakova, a obično blizu toga.
    fn nested(&mut self, room: usize) -> String {
        if room < 6 {
            return self.letters(room.max(1));
        }
        let (before, after) = (self.below(3), self.below(3));
        let left = room - before - after;
        let count = 2 + self.below(299.min(left / 2 - 1).max(1));
        let inner = self.nested(left / count);
        format!(
            "{}{count}[{inner}]{}",
            self.letters(before),
            self.letters(after)
        )
    }
}

fn one_simple(s: String) -> String {
    let mut out = String::with_capacity(s.len());
    let mut waiting: Vec<(usize, usize)> = Vec::new();
    let mut count = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
            b'[' => {
                waiting.push((out.len(), count));
                count = 0;
            }
            b']' => {
                let (start, times) = waiting.pop().unwrap();
                let end = out.len();
                out.reserve((end - start) * (times - 1));
                for _ in 1..times {
                    out.extend_from_within(start..end);
                }
            }
            _ => out.push(char::from(byte)),
        }
    }
    out
}

fn one_bytes(s: String) -> String {
    let mut out: Vec<u8> = Vec::with_capacity(s.len());
    let mut waiting: Vec<(usize, usize)> = Vec::new();
    let mut count = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
            b'[' => {
                waiting.push((out.len(), count));
                count = 0;
            }
            b']' => {
                let (start, times) = waiting.pop().unwrap();
                let end = start + (out.len() - start) * times;
                out.reserve(end - out.len());
                while out.len() < end {
                    let ready = out.len() - start;
                    let step = ready.min(end - out.len());
                    out.extend_from_within(start..start + step);
                }
            }
            _ => out.push(byte),
        }
    }
    String::from_utf8(out).unwrap()
}

fn stack_repeat(s: String) -> String {
    let mut waiting: Vec<(String, usize)> = Vec::new();
    let mut current = String::new();
    let mut count = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
            b'[' => {
                let outer = std::mem::take(&mut current);
                waiting.push((outer, std::mem::take(&mut count)));
            }
            b']' => {
                let (outer, times) = waiting.pop().unwrap();
                let inner = std::mem::replace(&mut current, outer);
                current.push_str(&inner.repeat(times));
            }
            _ => current.push(char::from(byte)),
        }
    }
    current
}

fn make(layout: &str, n: usize, random: &mut Random) -> String {
    match layout {
        "mixed" => loop {
            let s = random.nested(n);
            if s.len() <= 30 {
                return s;
            }
        },
        "words" => match n {
            10 => format!("2[{}]", random.letters(5)),
            100 | 1_000 => format!("{}[{}]", n / 10, random.letters(10)),
            10_000 => format!("10[100[{}]]", random.letters(10)),
            _ => format!("100[100[{}]]", random.letters(10)),
        },
        "letter" => match n {
            10 | 100 => format!("{n}[{}]", random.letters(1)),
            1_000 => format!("10[100[{}]]", random.letters(1)),
            10_000 => format!("100[100[{}]]", random.letters(1)),
            _ => format!("5[100[200[{}]]]", random.letters(1)),
        },
        _ => {
            let mut s = match n {
                10 => format!("2[{}]", random.letters(5)),
                100 | 1_000 => format!("{}[{}]", n / 4, random.letters(4)),
                10_000 => format!("100[25[{}]]", random.letters(4)),
                _ => format!("100[250[{}]]", random.letters(4)),
            };
            while s.len() + 3 <= 30 {
                s = format!("1[{s}]");
            }
            s
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Izlaz se oslobađa u merenju, svima
/// jednako; ulazi se prave pre njega.
fn measure(solve: Solver, inputs: &[String]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for s in batch {
                    black_box(solve(black_box(s)));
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

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "words", "letter", "ones"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiji zapis, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let inputs: Vec<_> = (0..512).map(|_| make(layout, n, &mut random)).collect();
            assert!(inputs.iter().all(|s| s.len() <= 30));
            let extra = [
                ("one_simple", one_simple as Solver),
                ("one_bytes", one_bytes),
                ("stack_repeat", stack_repeat),
            ];
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let longest = inputs.iter().map(|s| solve(s.clone()).len()).max();
                let longest = longest.unwrap();
                assert!(longest <= n && longest * 2 > n, "{layout}: {longest}");
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>10.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            // Zapis bez ijedne zagrade, od 30 slova: ovde nema šta da se radi.
            if layout == "mixed" && n == 10 {
                let inputs: Vec<_> = (0..512).map(|_| random.letters(30)).collect();
                for (name, solve) in SOLUTIONS {
                    let ns = measure(solve, &inputs);
                    println!("bez zagrada, 30 slova  {name:<12} {ns:>10.1} ns");
                    fields.push(format!("\"plain_{name}\": {ns:.1}"));
                }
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
