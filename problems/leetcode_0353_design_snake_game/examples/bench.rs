//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0353_design_snake_game --example bench`
//!
//! n je dužina zmije. Zadatak daje najviše 50 komada hrane, dakle dužinu
//! do 51; veće su merene da se vidi kuda koje rešenje ide. Upisuje se
//! vreme po potezu, sa pravljenjem i odbacivanjem igre. Hrana je na prvih
//! n - 1 polja puta, a poteza je uvek 10.000.
//! - `small`: tabla 100 x 100, put je vijuga po redovima, pa u krug;
//! - `large`: tabla 10.000 x 10.000, put je dug red levo-desno;
//! - `down`: ista velika tabla, a put ide naniže, pa je svako polje na
//!   drugom mestu u memoriji.

use leetcode_0353_design_snake_game::{bit_table, hash_set, scan_queue};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 30, 51, 300, 1_000];
const MOVES: usize = 10_000;
const ROUNDS: usize = 11;

type Runner = fn(i32, Vec<Vec<i32>>, Vec<String>);

macro_rules! runner {
    ($module:ident) => {{
        fn run(side: i32, food: Vec<Vec<i32>>, moves: Vec<String>) {
            let mut game = $module::SnakeGame::new(black_box(side), side, food);
            for direction in moves {
                assert!(black_box(game.make_a_move(direction)) >= 0);
            }
        }
        (stringify!($module), run as Runner)
    }};
}

/// Smerovi puta kojim zmija nikad ne udari u sebe.
fn path(layout: &str) -> String {
    let route = match layout {
        // Vijuga kroz kolone 1..99, pa nazad gore kolonom 0.
        "small" => {
            let there = "R".repeat(98) + "D" + &"L".repeat(98) + "D";
            let last = "R".repeat(98) + "D" + &"L".repeat(99);
            let round = there.repeat(49) + &last + &"U".repeat(99) + "R";
            format!("R{round}")
        }
        "large" => "R".repeat(9_999) + "D",
        _ => "D".repeat(9_999) + "R",
    };
    route.chars().cycle().take(MOVES).collect()
}

/// Medijana po jednom potezu, u nanosekundama.
fn measure(run: Runner, layout: &str, length: usize) -> f64 {
    let side = if layout == "small" { 100 } else { 10_000 };
    let moves: Vec<String> = path(layout).chars().map(String::from).collect();
    let (mut r, mut c) = (0, 0);
    let food: Vec<Vec<i32>> = moves[..length - 1]
        .iter()
        .map(|m| {
            match m.as_str() {
                "D" => r += 1,
                "U" => r -= 1,
                "L" => c -= 1,
                _ => c += 1,
            }
            vec![r, c]
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut total) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(15) {
                let input = (food.clone(), moves.clone());
                let start = Instant::now();
                run(side, input.0, input.1);
                spent += start.elapsed();
                total += MOVES;
            }
            spent.as_nanos() as f64 / total as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [runner!(scan_queue), runner!(hash_set), runner!(bit_table)];
    let mut sections = Vec::new();
    for layout in ["small", "large", "down"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<5} n={n:>5}  {name:<10} {ns:>8.2} ns po potezu");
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
