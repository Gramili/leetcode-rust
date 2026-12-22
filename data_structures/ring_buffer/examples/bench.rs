//! Meri tri reda, prsten sa ostatkom i `VecDeque`, i upisuje `bench.json`.
//! `cargo run --release -p ds_ring_buffer --example bench`

use ds_ring_buffer::{modulo, ring, shifting, two_stacks};
use leetcode_types::bench::in_fresh_process;
use std::collections::VecDeque;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        // Krug duži od 100 ms meri se tri puta, a duži od sekunde jednom.
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

trait Line {
    fn make(n: usize) -> Self;
    fn put(&mut self, item: u64);
    fn take(&mut self) -> Option<u64>;
}

macro_rules! line {
    ($queue:ty, $make:expr, $put:ident, $take:ident) => {
        impl Line for $queue {
            fn make(n: usize) -> Self {
                let make: fn(usize) -> Self = $make;
                make(n)
            }
            fn put(&mut self, item: u64) {
                let _ = self.$put(item);
            }
            fn take(&mut self) -> Option<u64> {
                self.$take()
            }
        }
    };
}
line!(shifting::Queue<u64>, |_| Self::new(), push, pop);
line!(two_stacks::Queue<u64>, |_| Self::new(), push, pop);
line!(ring::Queue<u64>, |_| Self::new(), push, pop);
line!(VecDeque<u64>, |_| Self::new(), push_back, pop_front);
// Jedini kome se veličina zadaje unapred, jer ne ume da raste.
line!(
    modulo::Queue<u64>,
    |n| Self::with_capacity(n + 1),
    push,
    pop
);

fn filled<Q: Line>(n: usize) -> Q {
    let mut queue = Q::make(n);
    for i in 0..n as u64 {
        queue.put(i);
    }
    queue
}

fn run<Q: Line>(layout: &str, n: usize, shifts: bool) -> f64 {
    match layout {
        // U redu stalno čeka n; jedan uđe i jedan izađe. Računa se na 1.000.
        "stalno" => {
            let mut queue: Q = filled(n);
            // Krug je duži od reda, da i presipanje dva steka uđe u prosek.
            let steps = if shifts { 1_000 } else { 1_000.max(4 * n) };
            measure(|| {
                for i in 0..steps as u64 {
                    queue.put(i);
                    black_box(queue.take());
                }
            }) / steps as f64
                * 1_000.0
        }
        // Prazan red primi n elemenata, pa ih sve izda. Računa se na 1.000.
        "talas" => {
            measure(|| {
                let mut queue: Q = filled(n);
                while let Some(item) = queue.take() {
                    black_box(item);
                }
            }) / n as f64
                * 1_000.0
        }
        // Koliko traje samo prvi izlaz, kad ih n čeka. Mnogo redova odjednom,
        // da jedno čitanje sata ne bi bilo veće od onog što se meri.
        _ => {
            let count = (10_000_000 / n).min(100_000);
            let mut samples: Vec<f64> = (0..5)
                .map(|_| {
                    let mut queues: Vec<Q> = (0..count).map(|_| filled(n)).collect();
                    let start = Instant::now();
                    for queue in &mut queues {
                        black_box(queue.take());
                    }
                    start.elapsed().as_nanos() as f64 / count as f64
                })
                .collect();
            samples.sort_by(f64::total_cmp);
            samples[2]
        }
    }
}

type Runner = fn(&str, usize, bool) -> f64;

fn main() {
    let names: [(&str, Runner); 5] = [
        ("shifting", run::<shifting::Queue<u64>>),
        ("two_stacks", run::<two_stacks::Queue<u64>>),
        ("ring", run::<ring::Queue<u64>>),
        ("modulo", run::<modulo::Queue<u64>>),
        ("std", run::<VecDeque<u64>>),
    ];
    let mut sections = Vec::new();
    for layout in ["stalno", "talas", "zastoj"] {
        let mut rows = Vec::new();
        for n in SIZES {
            if layout == "zastoj" && n > 100_000 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in names {
                // Milion elemenata kroz pomeranje bi trajalo minutima.
                if layout == "talas" && name == "shifting" && n > 100_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || {
                    run(layout, n, name == "shifting")
                });
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            println!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
