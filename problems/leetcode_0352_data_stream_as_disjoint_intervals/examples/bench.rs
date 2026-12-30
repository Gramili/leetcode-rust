//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0352_data_stream_as_disjoint_intervals --example bench`
//!
//! n je broj poziva `add_num`; vreme je za sve pozive nad jednom strukturom,
//! zajedno sa njenim pravljenjem i oslobađanjem. Zadatak dozvoljava ukupno
//! 30.000 poziva, od toga 100 pitanja.
//! - `rare`: slučajni brojevi od 0 do 10.000, jedno pitanje na 300 dodavanja
//!   (za n do 300 samo jedno, na kraju);
//! - `each`: isti brojevi, pitanje posle svakog dodavanja;
//! - `apart`: opadajući parni brojevi, pa je svaki nov opseg na početku;
//!   posle 5.001 kreće ispočetka i svi su ponovljeni; pitanja kao u `rare`;
//! - `runs`: deset nizova koji rastu naizmenično, pitanje posle svakog, pa je
//!   opsega stalno najviše deset (dodatno pitanje iz zadatka).
//!
//! `union_find` nije rešenje sa stranice: disjunktni skupovi po vrednosti,
//! gde koren pamti kraj opsega, a pitanje prolazi kroz sve vrednosti.

use leetcode_0352_data_stream_as_disjoint_intervals::{
    Call, bit_table, number_set, range_map, sorted_ranges,
};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 9;

mod union_find {
    const VALUES: usize = 10_001;

    pub struct SummaryRanges {
        // parent[v] == NONE dok v nije stigao; koren je kraj svog opsega.
        parent: Vec<u32>,
    }

    const NONE: u32 = u32::MAX;

    impl SummaryRanges {
        pub fn new() -> Self {
            SummaryRanges {
                parent: vec![NONE; VALUES + 1],
            }
        }

        fn end(&mut self, mut v: usize) -> usize {
            while self.parent[v] as usize != v {
                // skraćivanje puta na pola
                self.parent[v] = self.parent[self.parent[v] as usize];
                v = self.parent[v] as usize;
            }
            v
        }

        pub fn add_num(&mut self, value: i32) {
            let v = value as usize;
            if self.parent[v] != NONE {
                return;
            }
            self.parent[v] = v as u32;
            if self.parent[v + 1] != NONE {
                self.parent[v] = v as u32 + 1;
            }
            if v > 0 && self.parent[v - 1] != NONE {
                let left = self.end(v - 1);
                self.parent[left] = v as u32;
            }
        }

        pub fn get_intervals(&mut self) -> Vec<Vec<i32>> {
            let mut ranges = Vec::new();
            let mut v = 0;
            while v < VALUES {
                if self.parent[v] != NONE {
                    let end = self.end(v);
                    ranges.push(vec![v as i32, end as i32]);
                    v = end;
                }
                v += 1;
            }
            ranges
        }
    }
}

type Runner = fn(&[Call]);

/// Kao u `lib.rs`, ali se svaki odgovor odmah oslobodi, kao kod pozivaoca.
macro_rules! runner {
    ($module:ident) => {{
        fn run(calls: &[Call]) {
            let mut summary = $module::SummaryRanges::new();
            for &call in calls {
                match call {
                    Call::Add(value) => summary.add_num(value),
                    Call::Get => drop(black_box(summary.get_intervals())),
                }
            }
            black_box(&summary);
        }
        (stringify!($module), run as Runner)
    }};
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Call> {
    let from = below(500);
    let mut calls = Vec::new();
    for i in 0..n {
        calls.push(Call::Add(match layout {
            "apart" => 10_000 - 2 * (i % 5_001),
            // nizovi počinju na svakih 1.000; do 10 · 950 nema dodira
            "runs" => (i % 10) * 1_000 + (i / 10 + from) % 950,
            _ => below(10_001),
        } as i32));
        if layout == "each" || layout == "runs" || (i + 1) % 300 == 0 || (n < 300 && i + 1 == n) {
            calls.push(Call::Get);
        }
    }
    calls
}

/// Medijana za jedan ceo spisak poziva, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    // Uz pitanje posle svakog dodavanja posao raste sa kvadratom.
    let batch = match layout {
        "each" => (1_000 / n).clamp(1, 100),
        _ => (20_000 / n).clamp(1, 300),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Vec<Call>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for one in &inputs {
                    run(black_box(one));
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

fn main() {
    let solutions = [
        runner!(number_set),
        runner!(sorted_ranges),
        runner!(range_map),
        runner!(bit_table),
        runner!(union_find),
    ];
    let mut sections = Vec::new();
    for (layout, sizes) in [
        ("rare", [10, 100, 1_000, 5_000, 30_000]),
        ("each", [10, 100, 300, 1_000, 3_000]),
        ("apart", [10, 100, 1_000, 5_000, 30_000]),
        ("runs", [10, 100, 1_000, 3_000, 9_000]),
    ] {
        let mut rows = Vec::new();
        for n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
