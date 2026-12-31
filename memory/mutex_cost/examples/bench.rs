//! Po n izmena u svakoj niti; meri se dok ne završe sve.
//! `cargo run --release -p mem_mutex_cost --example bench`
//!
//! Niti su zakucane za različita jezgra. Dodatne kolone:
//! - `plain`: jedna nit, običan broj koji mora u memoriju;
//! - `atomic_two`: dve niti i isti atomski broj;
//! - `far_items`: brava po broju, a svaka u svojoj keš liniji;
//! - `lock_four`, `atomic_four`: isto kao za dve niti, samo sa četiri;
//! - `work`, `work_lock`, `work_atomic`: dve niti, a pre svake izmene i
//!   sopstveni račun, bez zajedničkog broja, sa bravom i sa atomikom;
//! - `sleeps`: nije vreme, nego koliko puta su dve niti iz `contended`
//!   zaspale, zajedno, za ceo posao (medijana krugova).

use leetcode_types::bench::in_fresh_process;
use mem_mutex_cost::{atomic, contended, free, per_item};
use std::hint::{black_box, spin_loop};
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);
/// Koliko koraka ima sopstveni račun između dve izmene.
const WORK: u64 = 1_000;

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

/// Po jedan procesor sa svakog jezgra, bez jezgra 0.
fn cores() -> Vec<usize> {
    let mut seen = Vec::new();
    let mut cores = Vec::new();
    for cpu in 0.. {
        let path = format!("/sys/devices/system/cpu/cpu{cpu}/topology/thread_siblings_list");
        let Ok(text) = std::fs::read_to_string(path) else {
            break;
        };
        if !seen.contains(&text) {
            seen.push(text);
            cores.push(cpu);
        }
    }
    cores.split_off(1)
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

/// Medijana vremena dok svih `threads` niti ne završi `work(broj niti)`,
/// u nanosekundama. Niti žive kroz ceo krug, pa se njihovo pravljenje ne
/// meri.
fn together(threads: usize, work: impl Fn(usize) + Sync) -> f64 {
    let cores = cores();
    assert!(cores.len() >= threads, "nema dovoljno jezgara");
    pin(cores[0]);
    let mut calls = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let go = Signal::default();
        let done: Vec<Signal> = (1..threads).map(|_| Signal::default()).collect();
        let spent = thread::scope(|scope| {
            for (i, done) in done.iter().enumerate() {
                let (go, work, cpu) = (&go, &work, cores[i + 1]);
                scope.spawn(move || {
                    pin(cpu);
                    done.0.store(u64::MAX, Ordering::Release);
                    for turn in 1..=calls {
                        go.wait(turn);
                        work(i + 1);
                        done.0.store(turn, Ordering::Release);
                    }
                });
            }
            done.iter().for_each(|one| one.wait(u64::MAX));
            let start = Instant::now();
            for turn in 1..=calls {
                go.0.store(turn, Ordering::Release);
                work(0);
                done.iter().for_each(|one| one.wait(turn));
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

/// Zajednička vrednost sama u svojoj liniji.
#[repr(align(128))]
#[derive(Default)]
struct Alone<T>(T);

/// Dve brave u istoj liniji, kao dva susedna elementa.
#[repr(align(128))]
#[derive(Default)]
struct Near([Mutex<u64>; 2]);

fn count(total: &AtomicU64, n: u64) {
    for _ in 0..n {
        total.fetch_add(1, Ordering::Relaxed);
    }
}

/// Račun koji drži samo registre; svaki korak zavisi od prethodnog.
fn own_work(mut x: u64) -> u64 {
    for _ in 0..WORK {
        x = black_box(x.wrapping_mul(0x9E37_79B9_7F4A_7C15).rotate_left(7));
    }
    x
}

fn working(n: u64, change: impl Fn()) {
    let mut x = 1;
    for _ in 0..n {
        x = own_work(x);
        change();
    }
    black_box(x);
}

/// Koliko puta je ova nit do sada sama prepustila procesor, dakle zaspala.
fn slept() -> u64 {
    let text = std::fs::read_to_string("/proc/thread-self/status").expect("stanje niti");
    let line = text
        .lines()
        .find(|l| l.starts_with("voluntary_ctxt_switches"));
    let count = line.and_then(|l| l.split_whitespace().last());
    count.and_then(|c| c.parse().ok()).expect("broj spavanja")
}

/// Medijana broja spavanja dok dve niti ne urade po n izmena.
fn sleeps(n: u64) -> f64 {
    let cores = cores();
    let mut samples: Vec<u64> = (0..ROUNDS)
        .map(|_| {
            let total = Alone(Mutex::new(0));
            let ready = Signal::default();
            let count = |cpu, first: bool| {
                pin(cpu);
                // Prva kreće kad i druga stigne, da se posao preklopi.
                if first {
                    ready.wait(1);
                } else {
                    ready.0.store(1, Ordering::Release);
                }
                let before = slept();
                contended::add(black_box(&total.0), n);
                slept() - before
            };
            thread::scope(|scope| {
                let other = scope.spawn(|| count(cores[1], false));
                count(cores[0], true) + other.join().expect("druga nit")
            })
        })
        .collect();
    samples.sort_unstable();
    samples[ROUNDS / 2] as f64
}

fn main() {
    let mut rows = Vec::new();
    for n in [1_000, 10_000, 100_000, 1_000_000] {
        type Way = (&'static str, fn(u64) -> f64);
        let ways: [Way; 13] = [
            ("free", |n| {
                together(1, |_| {
                    black_box(free::run(black_box(n)));
                })
            }),
            ("atomic", |n| {
                together(1, |_| {
                    black_box(atomic::run(black_box(n)));
                })
            }),
            ("contended", |n| {
                let total = Alone(Mutex::new(0));
                together(2, |_| contended::add(black_box(&total.0), black_box(n)))
            }),
            ("per_item", |n| {
                let each = Near::default();
                together(2, |i| per_item::add(black_box(&each.0[i]), black_box(n)))
            }),
            ("plain", |n| {
                together(1, |_| {
                    let mut total = 0_u64;
                    for _ in 0..black_box(n) {
                        *black_box(&mut total) += 1;
                    }
                    black_box(total);
                })
            }),
            ("atomic_two", |n| {
                let total = Alone(AtomicU64::new(0));
                together(2, |_| count(black_box(&total.0), black_box(n)))
            }),
            ("far_items", |n| {
                let each: [Alone<Mutex<u64>>; 2] = Default::default();
                together(2, |i| per_item::add(black_box(&each[i].0), black_box(n)))
            }),
            ("lock_four", |n| {
                let total = Alone(Mutex::new(0));
                together(4, |_| contended::add(black_box(&total.0), black_box(n)))
            }),
            ("atomic_four", |n| {
                let total = Alone(AtomicU64::new(0));
                together(4, |_| count(black_box(&total.0), black_box(n)))
            }),
            ("sleeps", sleeps),
            ("work", |n| together(2, |_| working(n, || ()))),
            ("work_lock", |n| {
                let total = Alone(Mutex::new(0_u64));
                together(2, |_| working(n, || *total.0.lock().unwrap() += 1))
            }),
            ("work_atomic", |n| {
                let total = Alone(AtomicU64::new(0));
                together(2, |_| {
                    working(n, || {
                        total.0.fetch_add(1, Ordering::Relaxed);
                    })
                })
            }),
        ];
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, way) in ways {
            // Sa sopstvenim računom bi milion izmena trajao predugo.
            if name.starts_with("work") && n > 10_000 {
                continue;
            }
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
