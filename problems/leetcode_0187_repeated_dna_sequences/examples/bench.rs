//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0187_repeated_dna_sequences --example bench`
//!
//! Rasporedi: slučajna slova, i tekst sastavljen od kopija nekoliko komada,
//! gde je većina prozora ponovljena. Dve varijante nisu rešenja sa stranice:
//! `code_counts` je heš tabela čiji je ključ broj umesto teksta, a
//! `sized_table` sopstvena heš tabela velika koliko treba za dati tekst.

use leetcode_0187_repeated_dna_sequences::{SOLUTIONS, Solver};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 100_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) as usize % limit
    }
}

/// Heš tabela sa brojem prozora kao ključem.
fn code_counts(s: String) -> Vec<String> {
    let mut counts: HashMap<u32, u32> = HashMap::new();
    let mut repeated = Vec::new();
    let mut code = 0;
    for (at, letter) in s.bytes().enumerate() {
        code = (code << 2 | u32::from(letter >> 1) & 3) & ((1 << 20) - 1);
        if at >= 9 {
            let count = counts.entry(code).or_default();
            *count += 1;
            if *count == 2 {
                repeated.push(s[at - 9..=at].to_string());
            }
        }
    }
    repeated
}

/// Otvoreno adresiranje: uz broj prozora stoje ista dva bita kao u rešenju
/// `two_bit_table`, a mesta ima bar dvaput više nego prozora.
fn sized_table(s: String) -> Vec<String> {
    let size = (2 * s.len()).next_power_of_two().max(16);
    let mut table = vec![0_u32; size];
    let mut repeated = Vec::new();
    let mut code = 0_u32;
    for (at, letter) in s.bytes().enumerate() {
        code = (code << 2 | u32::from(letter >> 1) & 3) & ((1 << 20) - 1);
        if at < 9 {
            continue;
        }
        let mut place = (code.wrapping_mul(0x9E37_79B1) >> (32 - size.ilog2())) as usize;
        // dok je na mestu neki drugi prozor, probaj sledeće
        while table[place] != 0 && table[place] >> 2 != code {
            place = (place + 1) & (size - 1);
        }
        match table[place] & 3 {
            0b00 => table[place] = code << 2 | 0b01,
            0b01 => {
                table[place] |= 0b10;
                repeated.push(s[at - 9..=at].to_string());
            }
            _ => {}
        }
    }
    repeated
}

/// Tekst od `n` slova. Kod kopija se redom lepe slučajni komadi od po 50
/// slova, iz zbirke od četiri.
fn input(layout: &str, n: usize, random: &mut Random) -> String {
    let mut letters =
        |count: usize| -> Vec<u8> { (0..count).map(|_| b"ACGT"[random.below(4)]).collect() };
    let mut text = Vec::with_capacity(n);
    if layout == "random" {
        text = letters(n);
    } else {
        let pieces: Vec<Vec<u8>> = (0..4).map(|_| letters(50)).collect();
        while text.len() < n {
            text.extend(&pieces[random.below(4)]);
        }
        text.truncate(n);
    }
    String::from_utf8(text).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// odgovora se ne mere; zauzimanje i oslobađanje tabela da.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (2_000 / n).clamp(1, 20);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(5) {
                let texts: Vec<String> =
                    (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let mut answers = Vec::with_capacity(batch);
                let start = Instant::now();
                for s in texts {
                    answers.push(solve(black_box(s)));
                }
                spent += start.elapsed();
                black_box(answers);
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["random", "copies"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra: [(&str, Solver); 2] =
                [("code_counts", code_counts), ("sized_table", sized_table)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // pet milijardi poređenja po pozivu
                if name == "earlier_windows" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<16} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
