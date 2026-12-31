//! Meri slanje svega, spisak heševa i Merkle tree, i upisuje `bench.json`.
//! `cargo run --release -p ds_merkle_tree --example bench`
//!
//! Dve kopije po n blokova od 64 bajta. Heševi su već izračunati na obe
//! strane, a meri se samo rad procesora, bez mreže:
//! - `jedan`: poređenje kad se razlikuje jedan blok;
//! - `stoti`: poređenje kad se razlikuje svaki stoti;
//! - `svi`: poređenje kad se razlikuju svi;
//! - `izmena`: jedan blok dobije nov sadržaj (kod slanja svega nema šta);
//! - `pravljenje`: heševi za sve blokove, po bloku;
//! - `promet_*`: bajtova preko mreže, i `poruka` u oba smera, prebrojano.

use ds_merkle_tree::{Random, flat::HashList, tree::MerkleTree, whole};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(5);
const BLOCK: usize = 64;

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut work: impl FnMut()) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    loop {
        let start = Instant::now();
        for _ in 0..times {
            work();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        // Krug duži od 100 ms meri se tri puta.
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run(layout: &str, n: usize, kind: &str) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mine: Vec<Vec<u8>> = (0..n).map(|_| random.block(BLOCK)).collect();
    if layout == "pravljenje" {
        return match kind {
            "flat" => measure(|| _ = black_box(HashList::new(&mine))),
            _ => measure(|| _ = black_box(MerkleTree::new(&mine))),
        } / n as f64;
    }
    let (mut list, mut merkle) = (HashList::new(&mine), MerkleTree::new(&mine));
    if layout == "izmena" {
        let fresh: Vec<(usize, Vec<u8>)> = (0..4_096)
            .map(|_| (random.below(n), random.block(BLOCK)))
            .collect();
        let mut next = fresh.iter().cycle();
        return measure(|| {
            let (i, block) = next.next().expect("ukrug");
            match kind {
                "flat" => list.set(*i, block),
                _ => merkle.set(*i, block),
            }
        });
    }
    // Osam različitih drugih kopija, da se grananje ne nauči napamet.
    let step = match layout.trim_start_matches("promet_") {
        "jedan" => n,
        "stoti" => 100,
        _ => 1,
    };
    let others = if n < 1_000_000 { 8 } else { 2 };
    let copies: Vec<_> = (0..others)
        .map(|_| {
            let mut theirs = mine.clone();
            let first = random.below(step);
            for i in (first..n).step_by(step) {
                // Jedan bajt, na nasumičnom mestu u bloku.
                theirs[i][random.below(BLOCK)] ^= 1;
            }
            (HashList::new(&theirs), MerkleTree::new(&theirs), theirs)
        })
        .collect();
    if layout.starts_with("promet_") {
        let (their_list, their_tree, theirs) = &copies[0];
        return match kind {
            "whole" => whole::diff(&mine, theirs).bytes,
            "flat" => list.diff(their_list).bytes,
            "poruka" => merkle.diff(their_tree).rounds,
            _ => merkle.diff(their_tree).bytes,
        } as f64;
    }
    let mut next = copies.iter().cycle();
    measure(|| {
        let (their_list, their_tree, theirs) = next.next().expect("ukrug");
        match kind {
            "whole" => _ = black_box(whole::diff(&mine, theirs)),
            "flat" => _ = black_box(list.diff(their_list)),
            _ => _ = black_box(merkle.diff(their_tree)),
        }
    })
}

fn main() {
    let layouts = [
        "jedan",
        "stoti",
        "svi",
        "izmena",
        "pravljenje",
        "promet_jedan",
        "promet_stoti",
        "promet_svi",
    ];
    let mut sections = Vec::new();
    for layout in layouts {
        let kinds: &[&str] = match layout {
            "izmena" | "pravljenje" => &["flat", "tree"],
            "jedan" | "stoti" | "svi" => &["whole", "flat", "tree"],
            _ => &["whole", "flat", "tree", "poruka"],
        };
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for kind in kinds {
                let id = format!("{layout}/{n}/{kind}");
                let value = in_fresh_process(&id, || run(layout, n, kind));
                fields.push(format!("\"{kind}\": {value:.2}"));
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
