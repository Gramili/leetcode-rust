//! Meri red između dve niti i upisuje `bench.json`.
//! `cargo run --release -p ds_spsc_queue --example bench`
//!
//! n je broj mesta u redu. Dve niti su zakucane za dva različita jezgra, a
//! ko ne može dalje, pokušava ponovo bez spavanja.
//! - `protok`: jedna šalje koliko može, druga prima; vreme po poruci;
//! - `odziv`: poruka ode i vrati se kroz drugi red; vreme po krugu;
//! - `jedna`: push pa pop u istoj niti, bez ikakvog takmičenja.

use ds_spsc_queue::variants::{self, Apart64, Apart128, Close};
use ds_spsc_queue::{Receive1, Send1, channel, locked_pair, ring, spsc};
use leetcode_types::bench::in_fresh_process;
use std::hint::{black_box, spin_loop};
use std::sync::Barrier;
use std::sync::mpsc::sync_channel;
use std::thread;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [2, 16, 128, 1_024, 16_384];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(20);

#[cfg(target_os = "linux")]
fn pin(cpu: usize) {
    unsafe extern "C" {
        fn sched_setaffinity(pid: i32, size: usize, mask: *const u64) -> i32;
    }
    let mut mask = [0u64; 16];
    mask[cpu / 64] |= 1 << (cpu % 64);
    // SAFETY: maska ima baš onoliko bajtova koliko je prijavljeno, a 0
    // označava nit koja zove. Neuspeh znači samo da nit nije zakucana.
    let failed = unsafe { sched_setaffinity(0, size_of_val(&mask), mask.as_ptr()) };
    assert_eq!(failed, 0, "nit nije zakucana za jezgro {cpu}");
}

#[cfg(not(target_os = "linux"))]
fn pin(_: usize) {}

/// Dva procesora koja nisu na istom jezgru.
fn cores() -> (usize, usize) {
    let path = "/sys/devices/system/cpu/cpu2/topology/thread_siblings_list";
    let text = std::fs::read_to_string(path).unwrap_or_default();
    // Procesor 4 ne deli jezgro sa procesorom 2 ni na jednom rasporedu na
    // kom ga ovaj spisak ne pominje.
    let same = text.trim().split([',', '-']).any(|cpu| cpu == "4");
    (2, if same { 5 } else { 4 })
}

fn send<T>(tx: &mut impl Send1<T>, mut item: T) {
    while let Err(back) = tx.push(item) {
        item = back;
        spin_loop();
    }
}

fn receive<T>(rx: &mut impl Receive1<T>) -> T {
    loop {
        if let Some(item) = rx.pop() {
            return item;
        }
        spin_loop();
    }
}

/// Medijana vremena po jednoj od `times` poruka. `round` pušta ceo krug, a
/// broj poruka se udvostručuje dok on ne traje bar `ROUND`.
fn measure(mut round: impl FnMut(u64) -> Duration) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u64) = (Vec::new(), 10_000);
    while samples.len() < ROUNDS {
        let spent = round(times);
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Vreme meri strana koja prima, od zajedničkog početka do poslednje poruke.
fn flow(send_all: impl FnOnce(u64) + Send, receive_all: impl FnOnce(u64), many: u64) -> Duration {
    let ready = Barrier::new(2);
    thread::scope(|s| {
        s.spawn(|| {
            pin(cores().1);
            ready.wait();
            send_all(many);
        });
        ready.wait();
        let start = Instant::now();
        receive_all(many);
        start.elapsed()
    })
}

fn check(sum: u64, many: u64) {
    assert_eq!(sum, many * (many - 1) / 2);
}

fn run<S: Send1<u64>, R: Receive1<u64>>(
    make: fn(usize) -> (S, R),
    layout: &str,
    size: usize,
) -> f64 {
    pin(cores().0);
    match layout {
        "protok" => measure(|many| {
            let (mut tx, mut rx) = make(size);
            flow(
                move |many| (0..many).for_each(|i| send(&mut tx, i)),
                move |many| check((0..many).map(|_| receive(&mut rx)).sum(), many),
                many,
            )
        }),
        "odziv" => measure(|many| {
            let ((mut there, mut arrived), (mut back, mut home)) = (make(size), make(size));
            flow(
                move |many| {
                    for _ in 0..many {
                        let item = receive(&mut arrived);
                        send(&mut back, item);
                    }
                },
                move |many| {
                    let round = |i| {
                        send(&mut there, i);
                        receive(&mut home)
                    };
                    check((0..many).map(round).sum(), many);
                },
                many,
            )
        }),
        _ => {
            let (mut tx, mut rx) = make(size);
            measure(|many| {
                let start = Instant::now();
                for i in 0..many {
                    send(&mut tx, black_box(i));
                    black_box(receive(&mut rx));
                }
                start.elapsed()
            })
        }
    }
}

/// Isti kanal, ali nit koja ne može dalje spava dok je druga ne probudi.
fn blocking(layout: &str, size: usize) -> f64 {
    if layout != "protok" {
        return f64::NAN;
    }
    pin(cores().0);
    measure(|many| {
        let (tx, rx) = sync_channel(size);
        flow(
            move |many| (0..many).for_each(|i| tx.send(i).expect("primalac radi")),
            move |many| {
                let sum = (0..many).map(|_| rx.recv().expect("pošiljalac radi")).sum();
                check(sum, many);
            },
            many,
        )
    })
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 9] = [
        ("locked", |l, n| run(locked_pair, l, n)),
        ("channel", |l, n| run(channel::queue, l, n)),
        ("ring", |l, n| run(ring::queue, l, n)),
        ("spsc", |l, n| run(spsc::queue, l, n)),
        ("cached", |l, n| {
            run(variants::queue::<_, Close, true>, l, n)
        }),
        ("apart", |l, n| {
            run(variants::queue::<_, Apart128, false>, l, n)
        }),
        ("apart64", |l, n| {
            run(variants::queue::<_, Apart64, true>, l, n)
        }),
        ("safe", |l, n| run(variants::safe_queue, l, n)),
        ("blocking", blocking),
    ];
    let mut sections = Vec::new();
    for layout in ["protok", "odziv", "jedna"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                if name == "blocking" && layout != "protok" {
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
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
