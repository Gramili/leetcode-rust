//! Meri `String`, niz komada i rope, i upisuje `bench.json`.
//! `cargo run --release -p ds_rope --example bench`
//!
//! Tekst ima oko n bajtova. Svaki broj je vreme jedne operacije:
//! - `izmene`: jedno slovo se ukuca ili obriše, svaki put na drugom,
//!   nasumičnom mestu; `gap` je gap buffer sa svoje stranice;
//! - `kucanje`: 16 slova pa 16 brisanja, sve na jednom mestu;
//! - `premestanje`: četvrtina teksta se iseče i vrati na drugo mesto;
//! - `znak`: čitanje znaka na nasumičnom mestu;
//! - `prolaz`: prebrojavanje razmaka u celom tekstu, komad po komad;
//! - `memorija`: bajtova na heap-u po bajtu teksta, posle 1.000 izmena;
//! - `komadi`: `izmene` za rope sa komadima raznih veličina.

use ds_gap_buffer::gap;
use ds_rope::{Text, chunks::Chunks, rope::Rope, string};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1_000, 10_000, 100_000, 1_000_000, 10_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Broji bajtove na heap-u, ali samo kad se to traži, da vreme ostane čisto.
struct Counting;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if COUNT.load(Relaxed) {
            BYTES.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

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

/// Nasumičan tekst; oko svako petnaesto slovo je naše, od dva bajta.
fn text(n: usize, random: &mut Random) -> String {
    let mut text = String::new();
    while text.len() < n {
        text.push(match random.below(30) {
            0 => 'č',
            1 => 'š',
            2..=6 => ' ',
            k => char::from(b'a' + (k - 7) as u8),
        });
    }
    text
}

/// Mesto najbliže broju `at`, a da ne padne usred znaka.
fn boundary(text: &str, mut at: usize) -> usize {
    while !text.is_char_boundary(at) {
        at -= 1;
    }
    at
}

/// Mesto izmene, i da li se kuca ili briše.
type Step = (usize, bool);

/// 1.000 izmena. Kuca se deset slova na deset mesta, pa se brišu obrnutim
/// redom, da bi tekst na kraju bio isti kao na početku.
fn edits(text: &str, random: &mut Random) -> Vec<Step> {
    let (mut now, mut steps) = (text.to_string(), Vec::new());
    for _ in 0..50 {
        let mut typed = Vec::new();
        for _ in 0..10 {
            let at = boundary(&now, random.below(now.len() + 1));
            steps.push((at, true));
            typed.push((at, false));
            now.insert(at, 'x');
        }
        while let Some(step) = typed.pop() {
            now.remove(step.0);
            steps.push(step);
        }
    }
    steps
}

/// 1.024 izmene na jednom mestu, u sredini.
fn typing(text: &str) -> Vec<Step> {
    let at = boundary(text, text.len() / 2);
    let one = |step: usize| match step % 32 {
        k if k < 16 => (at + k, true),
        k => (at + 31 - k, false),
    };
    (0..1_024).map(one).collect()
}

fn apply<T: Text>(text: &mut T, steps: &[Step]) {
    for &(at, typing) in steps {
        if typing {
            text.put(at, "x");
        } else {
            black_box(text.take_out(at, at + 1));
        }
    }
}

fn run<T: Text>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let text = text(n, &mut random);
    if layout == "memorija" {
        let steps = edits(&text, &mut random);
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let mut mine = T::open(&text);
        apply(&mut mine, &steps);
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        return held as f64 / text.len() as f64;
    }
    let mut mine = T::open(&text);
    match layout {
        "izmene" | "kucanje" => {
            let steps = match layout {
                "izmene" => edits(&text, &mut random),
                _ => typing(&text),
            };
            measure(|| apply(&mut mine, &steps)) / steps.len() as f64
        }
        "premestanje" => measure(|| {
            // Četvrtina od nasumičnog mesta ode na drugo nasumično mesto.
            // Granice se traže u samoj strukturi, jer se tekst menja.
            let place = |mine: &T, mut at: usize| {
                while at > 0 && mine.read(at).is_none() {
                    at -= 1;
                }
                at
            };
            let from = place(&mine, random.below(n / 2));
            let to = place(&mine, from + n / 4);
            let piece = mine.take_out(from, to);
            let back = place(&mine, random.below(n / 2));
            mine.put_back(back, piece);
        }),
        "znak" => {
            let any = |_| boundary(&text, random.below(text.len() - 1));
            let places: Vec<usize> = (0..4_096).map(any).collect();
            let work = || {
                for &at in &places {
                    black_box(mine.read(at));
                }
            };
            measure(work) / places.len() as f64
        }
        _ => measure(|| {
            let mut spaces = 0;
            mine.walk(|p| spaces += p.bytes().filter(|&b| b == b' ').count());
            black_box(spaces);
        }),
    }
}

/// Isti koraci u gap buffer-u; briše se slovo levo od kursora.
fn gap(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let text = text(n, &mut random);
    let steps = match layout {
        "izmene" => edits(&text, &mut random),
        _ => typing(&text),
    };
    let mut editor = gap::Editor::new(&text);
    let work = || {
        for &(at, typing) in &steps {
            if typing {
                editor.move_to(at);
                editor.insert('x');
            } else {
                editor.move_to(at + 1);
                editor.backspace();
            }
        }
    };
    measure(work) / steps.len() as f64
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("string", run::<string::Text>),
        ("chunks", run::<Chunks>),
        ("rope", run::<Rope>),
    ];
    let mut sections = Vec::new();
    let layouts = [
        "izmene",
        "kucanje",
        "premestanje",
        "znak",
        "prolaz",
        "memorija",
    ];
    for layout in layouts {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.3}"));
            }
            if ["izmene", "kucanje"].contains(&layout) {
                let id = format!("{layout}/{n}/gap");
                let ns = in_fresh_process(&id, || gap(layout, n));
                fields.push(format!("\"gap\": {ns:.3}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Koliki komad: isti rope, a menja se samo MAX. Ovde je n baš MAX.
    let sizes: [(usize, Runner); 5] = [
        (64, run::<Rope<64>>),
        (256, run::<Rope<256>>),
        (1_024, run::<Rope<1_024>>),
        (4_096, run::<Rope<4_096>>),
        (16_384, run::<Rope<16_384>>),
    ];
    let mut rows = Vec::new();
    for (max, run) in sizes {
        let mut fields = vec![format!("\"n\": {max}")];
        for layout in ["izmene", "prolaz", "memorija"] {
            let id = format!("komadi/{layout}/{max}");
            let value = in_fresh_process(&id, || run(layout, 1_000_000));
            fields.push(format!("\"{layout}\": {value:.3}"));
        }
        eprintln!("komadi: {}", fields.join(", "));
        rows.push(format!("    {{ {} }}", fields.join(", ")));
    }
    sections.push(format!("  \"komadi\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
