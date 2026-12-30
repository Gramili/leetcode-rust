//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0433_minimum_genetic_mutation --example bench`
//!
//! n je broj gena na spisku. Zadatak dozvoljava najviše 10; 100 i 1.000 su
//! tu samo da se vidi šta bi bilo sa dužim spiskom. Rasporedi:
//! - `chain`: geni su redom nastajali jedan iz drugog, cilj je poslednji;
//! - `dense`: menja se samo nekoliko mesta, pa svako ima mnogo suseda;
//! - `apart`: kao `dense`, ali cilj nema nijednog suseda;
//! - `absent`: kao `dense`, ali cilja na spisku nema.
//!
//! `release` nije rešenje: samo oslobodi ulaz, i pokazuje koliko od svakog
//! merenja odlazi na to.

use leetcode_0433_minimum_genetic_mutation::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [2, 5, 10, 100, 1_000];
const LAYOUTS: [&str; 4] = ["chain", "dense", "apart", "absent"];
const ROUNDS: usize = 15;
const EXTRA: [(&str, Solution); 1] = [("release", |_, _, _| 0)];

type Input = (String, String, Vec<String>);
type Gene = [u8; 8];

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
    /// Slučajna slova na prvih nekoliko mesta, a ostalo je isto.
    fn gene(&mut self, places: usize) -> Gene {
        let mut gene = *b"AACCGGTT";
        for letter in &mut gene[..places] {
            *letter = b"ACGT"[self.below(4)];
        }
        gene
    }
}

fn near(a: &Gene, b: &Gene) -> bool {
    a.iter().zip(b).filter(|(x, y)| x != y).count() == 1
}

fn input(layout: &str, n: usize, random: &mut Random) -> Input {
    // Toliko mesta da različitih gena ima bar četiri puta više nego što treba.
    let places = (1..=8).find(|&p| 4_usize.pow(p) >= 4 * n).unwrap_or(8) as usize;
    let start = random.gene(places);
    let mut used = HashSet::from([start]);
    let mut bank: Vec<Gene> = Vec::new();
    let mut end = start;
    if layout == "chain" {
        while bank.len() < n {
            // Jedno slovo se promeni; ako je taj gen već bio, bira se opet.
            let mut next = end;
            next[random.below(8)] = b"ACGT"[random.below(4)];
            if used.insert(next) {
                bank.push(next);
                end = next;
            }
        }
    } else {
        while used.contains(&end) || (layout == "apart" && near(&start, &end)) {
            end = random.gene(places.max(2));
        }
        used.insert(end);
        if layout != "absent" {
            bank.push(end);
        }
        while bank.len() < n {
            // Kod `apart` promašaji ne smeju da budu večni, pa jedno mesto više.
            let gene = random.gene(places + usize::from(layout == "apart"));
            if (layout == "apart" && near(&gene, &end)) || !used.insert(gene) {
                continue;
            }
            bank.push(gene);
        }
    }
    for i in (1..bank.len()).rev() {
        bank.swap(i, random.below(i + 1));
    }
    let text = |gene: Gene| String::from_utf8(gene.to_vec()).unwrap();
    (text(start), text(end), bank.into_iter().map(text).collect())
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugi spisak.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(3) && tries < 25 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let inputs: Vec<Input> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (start, end, bank) in inputs {
                    black_box(solve(black_box(start), black_box(end), black_box(bank)));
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

/// Pre merenja se sva rešenja slože na istim ulazima.
fn agree(layout: &str, n: usize) {
    let mut random = Random(77);
    for _ in 0..20 {
        let (start, end, bank) = input(layout, n, &mut random);
        let want = SOLUTIONS[0].1(start.clone(), end.clone(), bank.clone());
        for (name, solve) in SOLUTIONS {
            let got = solve(start.clone(), end.clone(), bank.clone());
            assert_eq!(got, want, "{name}, {layout}, {n}");
        }
        assert!(want == -1 || !["apart", "absent"].contains(&layout));
    }
}

fn main() {
    // Pomoćni procesi samo mere; provera bi im razbacala memoriju.
    let first_process = std::env::var("BENCH_ONLY").is_err();
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            if first_process {
                agree(layout, n);
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<18} {ns:>13.1} ns");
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
