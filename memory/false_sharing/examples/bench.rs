//! Dve niti, svaka po n koraka; meri se dok ne završe obe.
//! `cargo run --release -p mem_false_sharing --example bench`
//!
//! Niti su zakucane za dva različita jezgra. Dodatne kolone:
//! - `alone`: samo jedna nit, bez druge;
//! - `one_counter`: obe niti povećavaju isti brojač;
//! - `siblings`: kao `same_line`, ali su niti na istom jezgru;
//! - `read_near`, `read_far`: samo n čitanja granice, dok druga nit bez
//!   prestanka piše u brojač u istoj, odnosno u drugoj liniji.

use leetcode_types::bench::in_fresh_process;
use mem_false_sharing::{apart, local, reader, same_line};
use std::hint::{black_box, spin_loop};
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);

#[cfg(target_os = "linux")]
fn pin(cpu: usize) {
    unsafe extern "C" {
        fn sched_setaffinity(pid: i32, size: usize, mask: *const u64) -> i32;
    }
    let mut mask = [0u64; 16];
    mask[cpu / 64] |= 1 << (cpu % 64);
    // SAFETY: maska ima baš onoliko bajtova koliko je prijavljeno, a 0
    // označava nit koja zove.
    let failed = unsafe { sched_setaffinity(0, size_of_val(&mask), mask.as_ptr()) };
    assert_eq!(failed, 0, "nit nije zakucana za jezgro {cpu}");
}

#[cfg(not(target_os = "linux"))]
fn pin(_: usize) {}

/// Drugi procesor: na istom jezgru kao procesor 2, ili na drugom.
fn partner(same_core: bool) -> usize {
    let path = "/sys/devices/system/cpu/cpu2/topology/thread_siblings_list";
    let text = std::fs::read_to_string(path).expect("raspored jezgara");
    let twin = text
        .trim()
        .split([',', '-'])
        .filter_map(|cpu| cpu.parse().ok())
        .find(|&cpu| cpu != 2);
    match (same_core, twin) {
        (true, twin) => twin.expect("jezgro ima samo jednu nit"),
        (false, Some(4)) => 5,
        (false, _) => 4,
    }
}

/// Znak za početak i kraj; svaki na svojoj liniji, da ne kvari merenje.
#[repr(align(128))]
#[derive(Default)]
struct Signal(AtomicU64);

impl Signal {
    fn wait(&self, turn: u64) {
        while self.0.load(Ordering::Acquire) != turn {
            spin_loop();
        }
    }
}

/// Medijana vremena dok obe niti ne završe, u nanosekundama. Druga nit
/// živi kroz ceo krug, pa se njeno pravljenje ne meri.
fn pair(same_core: bool, main: impl Fn(), other: impl Fn() + Sync) -> f64 {
    pin(2);
    let mut calls = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let (go, done) = (Signal::default(), Signal::default());
        let spent = thread::scope(|scope| {
            scope.spawn(|| {
                pin(partner(same_core));
                done.0.store(u64::MAX, Ordering::Release);
                for turn in 1..=calls {
                    go.wait(turn);
                    other();
                    done.0.store(turn, Ordering::Release);
                }
            });
            done.wait(u64::MAX);
            let start = Instant::now();
            for turn in 1..=calls {
                go.0.store(turn, Ordering::Release);
                main();
                done.wait(turn);
            }
            start.elapsed()
        });
        if spent < ROUND {
            calls *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Medijana n čitanja granice dok druga nit neprekidno povećava `hits`.
fn reading(hits: &AtomicU64, limit: &AtomicU64, n: u64) -> f64 {
    pin(2);
    let (ready, stop) = (Signal::default(), Signal::default());
    thread::scope(|scope| {
        scope.spawn(|| {
            pin(partner(false));
            ready.0.store(1, Ordering::Release);
            while stop.0.load(Ordering::Acquire) == 0 {
                reader::count(black_box(hits), black_box(100));
            }
        });
        ready.wait(1);
        let mut calls = 1;
        let mut samples = Vec::new();
        while samples.len() < ROUNDS {
            let start = Instant::now();
            for _ in 0..calls {
                black_box(reader::read(black_box(limit), black_box(n)));
            }
            let spent = start.elapsed();
            if spent < ROUND {
                calls *= 2;
                continue;
            }
            samples.push(spent.as_nanos() as f64 / f64::from(calls));
        }
        stop.0.store(1, Ordering::Release);
        samples.sort_by(f64::total_cmp);
        samples[ROUNDS / 2]
    })
}

fn on_same_line(n: u64, same_core: bool) -> f64 {
    let c = Box::new(same_line::Counters::default());
    let (first, second) = (&c.first, &c.second);
    let work = |slot| same_line::count(black_box(slot), black_box(n));
    pair(same_core, || work(first), || work(second))
}

fn main() {
    let mut rows = Vec::new();
    for n in [1_000, 10_000, 100_000, 1_000_000] {
        type Way = (&'static str, fn(u64) -> f64);
        let ways: [Way; 9] = [
            ("same_line", |n| on_same_line(n, false)),
            ("apart", |n| {
                let c = Box::new(apart::Counters::default());
                let (first, second) = (&c.first.0, &c.second.0);
                let work = |slot| apart::count(black_box(slot), black_box(n));
                pair(false, || work(first), || work(second))
            }),
            ("local", |n| {
                let c = Box::new(local::Counters::default());
                let (first, second) = (&c.first, &c.second);
                let work = |slot| local::count(black_box(slot), black_box(n));
                pair(false, || work(first), || work(second))
            }),
            ("reader", |n| {
                let (hits, limit) = (AtomicU64::new(0), AtomicU64::new(5));
                let c = Box::new(reader::Shared { hits, limit });
                let write = || reader::count(black_box(&c.hits), black_box(n));
                pair(false, write, || {
                    black_box(reader::read(black_box(&c.limit), black_box(n)));
                })
            }),
            ("alone", |n| {
                let c = Box::new(same_line::Counters::default());
                let write = || same_line::count(black_box(&c.first), black_box(n));
                pair(false, write, || ())
            }),
            ("one_counter", |n| {
                let c = Box::new(same_line::Counters::default());
                let work = || same_line::count(black_box(&c.first), black_box(n));
                pair(false, work, work)
            }),
            ("siblings", |n| on_same_line(n, true)),
            ("read_near", |n| {
                let c = Box::new(same_line::Counters::default());
                reading(&c.first, &c.second, n)
            }),
            ("read_far", |n| {
                let c = Box::new(apart::Counters::default());
                reading(&c.first.0, &c.second.0, n)
            }),
        ];
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, way) in ways {
            let ns = in_fresh_process(&format!("{name}-{n}"), || way(n));
            println!("n={n:>8}  {name:<13} {ns:>12.1}");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"niti\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
