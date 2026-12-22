//! Meri `String`, niz redova i gap buffer, i upisuje `bench.json`.
//! `cargo run --release -p ds_gap_buffer --example bench`
//!
//! Tekst ima oko n bajtova, u redovima od po 40 do 80 bajtova:
//! - `kucanje`: 16 slova pa 16 brisanja, u sredini teksta;
//! - `skakanje`: pre svake izmene skok na nasumično mesto;
//! - `jedan_red`: kao `kucanje`, ali tekst nema nijedan prelom;
//! - `citanje`: ceo tekst kao jedan `String`; `raw` su samo bajtovi iz gap
//!   buffer-a, bez provere da li su ispravan UTF-8;
//! - `memorija`: bajtova na heap-u po bajtu teksta, posle 100 slova.

use ds_gap_buffer::{Editor, gap, lines, row_col, string};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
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
fn text(n: usize, one_line: bool, random: &mut Random) -> String {
    let (mut text, mut left) = (String::new(), 40 + random.below(41));
    while text.len() < n {
        if left == 0 {
            text.push(if one_line { ' ' } else { '\n' });
            left = 40 + random.below(41);
            continue;
        }
        left -= 1;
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

/// Skok i jedna izmena: kuda, i da li se kuca ili briše.
type Step = (usize, usize, usize, bool);

/// 1.000 skokova. Kuca se deset slova na deset mesta, pa se brišu obrnutim
/// redom, da bi tekst na kraju bio isti kao na početku.
fn jumps(text: &str, random: &mut Random) -> Vec<Step> {
    let (mut now, mut steps) = (text.to_string(), Vec::new());
    for _ in 0..50 {
        let mut typed = Vec::new();
        for _ in 0..10 {
            let at = boundary(&now, random.below(now.len() + 1));
            let (row, col) = row_col(&now, at);
            steps.push((at, row, col, true));
            typed.push((at + 1, row, col + 1, false));
            now.insert(at, 'x');
        }
        while let Some(step) = typed.pop() {
            now.remove(step.0 - 1);
            steps.push(step);
        }
    }
    steps
}

fn go_to_middle<E: Editor>(editor: &mut E, text: &str) {
    let at = boundary(text, text.len() / 2);
    let (row, col) = row_col(text, at);
    editor.go(at, row, col);
}

/// Vreme za 1.000 izmena, odnosno za jedno pravljenje celog teksta.
fn run<E: Editor>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let text = text(n, layout == "jedan_red", &mut random);
    if layout == "memorija" {
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let mut editor = E::open(&text);
        go_to_middle(&mut editor, &text);
        (0..100).for_each(|_| editor.type_char('x'));
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        return held as f64 / (text.len() + 100) as f64;
    }
    let mut editor = E::open(&text);
    match layout {
        "citanje" => measure(|| _ = black_box(editor.whole())),
        "skakanje" => {
            let steps = jumps(&text, &mut random);
            measure(|| {
                for &(at, row, col, typing) in &steps {
                    editor.go(at, row, col);
                    if typing {
                        editor.type_char('x');
                    } else {
                        editor.erase();
                    }
                }
            })
        }
        _ => {
            go_to_middle(&mut editor, &text);
            let work = || {
                for step in 0..1_024 {
                    if step % 32 < 16 {
                        editor.type_char(black_box('x'));
                    } else {
                        editor.erase();
                    }
                }
            };
            measure(work) / 1_024.0 * 1_000.0
        }
    }
}

/// Kopija oba dela gap buffer-a, onako kako bi otišla u datoteku.
fn raw(n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let text = text(n, false, &mut random);
    let mut editor = gap::Editor::new(&text);
    go_to_middle(&mut editor, &text);
    editor.insert('x');
    measure(|| {
        let (before, after) = editor.halves();
        black_box([before, after].concat());
    })
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("string", run::<string::Editor>),
        ("lines", run::<lines::Editor>),
        ("gap", run::<gap::Editor>),
    ];
    let mut sections = Vec::new();
    for layout in ["kucanje", "skakanje", "jedan_red", "citanje", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.3}"));
            }
            if layout == "citanje" {
                let ns = in_fresh_process(&format!("raw/{n}"), || raw(n));
                fields.push(format!("\"raw\": {ns:.3}"));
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
