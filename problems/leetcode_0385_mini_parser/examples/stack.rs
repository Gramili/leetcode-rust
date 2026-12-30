//! Koliko stack-a traži najdublji dozvoljen tekst: 25.000 zagrada jedna u
//! drugoj. `cargo run --release -p leetcode_0385_mini_parser --example stack`
//!
//! Prepunjen stack obara ceo program, pa svaki pokušaj ide u nov proces.
//! Polovljenjem se nalazi najmanja veličina, u KB, sa kojom posao uspe.

use leetcode_0385_mini_parser::{SOLUTIONS, dismantle, open_stack};
use std::process::Command;

const DEPTH: usize = 25_000;

/// Jedan posao, na niti sa zadatom veličinom stack-a.
fn attempt(job: &str, kilobytes: usize) {
    let text = "[".repeat(DEPTH) + &"]".repeat(DEPTH);
    let job = job.to_string();
    // Stavka za `drop` se napravi ovde, da u niti ostane samo oslobađanje.
    let ready = (job == "drop").then(|| open_stack::deserialize(text.clone()));
    let work = move || match ready {
        Some(item) => drop(item),
        None => {
            let (_, solve) = SOLUTIONS.into_iter().find(|s| s.0 == job).expect("ime");
            assert_eq!(dismantle(solve(text)), DEPTH);
        }
    };
    let thread = std::thread::Builder::new().stack_size(kilobytes << 10);
    thread.spawn(work).expect("nit").join().expect("posao");
}

fn main() {
    let words: Vec<String> = std::env::args().skip(1).collect();
    if let [job, kilobytes] = &words[..] {
        return attempt(job, kilobytes.parse().expect("broj"));
    }
    let program = std::env::current_exe().expect("putanja programa");
    for job in SOLUTIONS.map(|s| s.0).into_iter().chain(["drop"]) {
        let works = |kilobytes: usize| {
            let output = Command::new(&program)
                .args([job, &kilobytes.to_string()])
                .output();
            output.expect("nov proces").status.success()
        };
        let (mut fails, mut enough) = (0, 64 << 10);
        assert!(works(enough), "{job}");
        while enough - fails > 16 {
            let middle = (fails + enough) / 2;
            *(if works(middle) {
                &mut enough
            } else {
                &mut fails
            }) = middle;
        }
        println!(
            "{job:<11} {enough:>6} KB, po nivou {:>5} B",
            enough * 1024 / DEPTH
        );
    }
}
