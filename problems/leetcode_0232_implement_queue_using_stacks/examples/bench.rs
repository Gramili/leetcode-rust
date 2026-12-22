//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0232_implement_queue_using_stacks --example bench`
//!
//! n je najveća dužina reda. Zadatak dozvoljava najviše 100 poziva. Oblici:
//! - `fill`: n puta `push`, pa n puta `peek` i `pop`; vreme po naredbi;
//! - `swing`: n puta `push`, pa 2n puta `push`, `peek` i `pop` na toj dužini;
//!   vreme po naredbi;
//! - `worst`: jedna jedina naredba, najskuplja za to rešenje, nad redom od n
//!   elemenata koji su upravo upisani: `push` kod `eager_push`, inače `pop`.
//!
//! U prva dva se meri i `VecDeque`, pod imenom `plain`. U trećem ga nema:
//! njegov `pop` traje oko nanosekunde, a to je ispod onoga što sat ovde ume
//! da izmeri nad malo redova.

use leetcode_0232_implement_queue_using_stacks::{
    Op, PLAIN, Runner, SOLUTIONS, eager_push, lazy_transfer, round_trip,
};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const ROUNDS: usize = 15;

fn ops(layout: &str, n: usize) -> Vec<Op> {
    let value = |i: usize| Op::Push((i * 7 % 9 + 1) as i32);
    let mut ops: Vec<Op> = (0..n).map(value).collect();
    if layout == "fill" {
        ops.extend((0..n).flat_map(|_| [Op::Peek, Op::Pop]));
    } else {
        ops.extend((0..2 * n).flat_map(|i| [value(i), Op::Peek, Op::Pop]));
    }
    ops
}

/// Medijana krugova; krug vraća utrošeno vreme i broj izmerenih naredbi.
fn median(mut round: impl FnMut() -> (Duration, usize)) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let (time, count) = round();
                spent += time;
                calls += count;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Prosek po naredbi. Sat se čita tek posle celog kruga.
fn average(run: Runner, ops: &[Op]) -> f64 {
    let repeat = 20_000_usize.div_ceil(ops.len());
    median(|| {
        let start = Instant::now();
        for _ in 0..repeat {
            black_box(run(black_box(ops)));
        }
        (start.elapsed(), repeat * ops.len())
    })
}

/// Jedna naredba nad svakim od mnogo punih redova. Posle kruga se svaki red
/// vrati u isto stanje, bez merenja. Stekovi pri tom zadrže zauzeto mesto, pa
/// se meri samo presipanje, a ne i prvi rast niza.
macro_rules! worst {
    ($module:ident, $n:expr, |$queue:ident| $op:expr, $back:expr) => {{
        let mut queues: Vec<_> = (0..(30_000 / $n).max(5))
            .map(|_| {
                let mut $queue = $module::MyQueue::new();
                (0..$n).for_each(|_| $queue.push(3));
                $op;
                $back;
                $queue
            })
            .collect();
        median(|| {
            let start = Instant::now();
            for $queue in &mut queues {
                black_box($op);
            }
            let spent = start.elapsed();
            for $queue in &mut queues {
                $back;
            }
            (spent, queues.len())
        })
    }};
}

fn main() {
    let mut sections = Vec::new();
    let mut section = |layout: &str, names: &[&str], measure: &dyn Fn(&str, usize) -> f64| {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for name in names {
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(name, n));
                println!("{layout:<6} n={n:>5}  {name:<14} {ns:>10.2} ns/naredbi");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    };

    let all: Vec<(&str, Runner)> = SOLUTIONS.into_iter().chain([PLAIN]).collect();
    let names: Vec<&str> = all.iter().map(|&(name, _)| name).collect();
    for layout in ["fill", "swing"] {
        section(layout, &names, &|name, n| {
            let run = all.iter().find(|s| s.0 == name).unwrap().1;
            average(run, &ops(layout, n))
        });
    }
    section("worst", &names[..3], &|name, n| match name {
        "eager_push" => worst!(eager_push, n, |queue| queue.push(5), queue.pop()),
        "round_trip" => worst!(round_trip, n, |queue| queue.pop(), queue.push(5)),
        _ => worst!(lazy_transfer, n, |queue| queue.pop(), {
            // Presipa se samo u prazan izlazni stek, pa red kreće od početka.
            while !queue.empty() {
                queue.pop();
            }
            (0..n).for_each(|_| queue.push(5));
        }),
    });

    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
