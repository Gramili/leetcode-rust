//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0348_design_tic_tac_toe --example bench`
//!
//! n je stranica table. Brojke su nanosekunde **po potezu**: cela partija,
//! sa pravljenjem table, podeljena brojem poteza. Tri vrste partija:
//! - `random`: slučajna polja, naizmenično, do pobede ili pune table;
//! - `blocks`: prvi redom puni gornju polovinu, drugi donju, a poslednja
//!   kolona ostaje prazna do kraja, pa su linije dugo skoro pune;
//! - `short`: na novoj tabli se odigra samo prvih 2n poteza iz `random`.

use leetcode_0348_design_tic_tac_toe::{Move, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 10, 30, 100];
const ROUNDS: usize = 11;

/// Slučajan broj manji od `limit`.
fn below(state: &mut u64, limit: usize) -> usize {
    *state ^= *state << 13;
    *state ^= *state >> 7;
    *state ^= *state << 17;
    (*state >> 20) as usize % limit
}

fn game(layout: &str, n: usize, state: &mut u64) -> Vec<Move> {
    let side = n as i32;
    let mut moves: Vec<Move> = Vec::new();
    if layout == "blocks" {
        // Broj redova po igraču; kod neparnog n srednji red ostaje prazan.
        let half = side / 2;
        let order = (0..half).flat_map(|r| (0..side - 1).map(move |c| (r, c)));
        for (row, col) in order {
            moves.push((row, col, 1));
            moves.push((row + side - half, col, 2));
        }
        // Prvi dopuni jedan od svojih redova i pobedi.
        moves.push((below(state, half as usize) as i32, side - 1, 1));
        return moves;
    }
    let mut free: Vec<(i32, i32)> = (0..side * side).map(|i| (i / side, i % side)).collect();
    while !free.is_empty() {
        let (row, col) = free.swap_remove(below(state, free.len()));
        moves.push((row, col, 1 + moves.len() as i32 % 2));
    }
    // Partija se završava prvom pobedom.
    let mut out = Vec::new();
    let (_, counters) = SOLUTIONS[2];
    counters(side, &moves, &mut out);
    let end = out
        .iter()
        .position(|&w| w != 0)
        .map_or(moves.len(), |i| i + 1);
    moves.truncate(if layout == "short" {
        end.min(2 * n)
    } else {
        end
    });
    moves
}

/// Medijana po potezu, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    // Svaka partija je drugačija, da procesor ne nauči grananja napamet.
    let size = (20_000 / (n * n)).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut played) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let games: Vec<_> = (0..size).map(|_| game(layout, n, &mut state)).collect();
                let mut out = Vec::with_capacity(n * n);
                let start = Instant::now();
                for moves in &games {
                    out.clear();
                    run(n as i32, black_box(moves), &mut out);
                    black_box(&out);
                }
                spent += start.elapsed();
                played += games.iter().map(Vec::len).sum::<usize>();
            }
            spent.as_nanos() as f64 / played as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "blocks", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<7} n={n:>4}  {name:<11} {ns:>10.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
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
