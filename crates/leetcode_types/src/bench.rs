//! Pomoć za `examples/bench.rs` kod lista i stabala.

use std::process::{Command, exit};

/// Pusti merenje u novom procesu, pa vrati njegov rezultat.
///
/// Čvorovi se zauzimaju jedan po jedan, i mesto koje dobiju zavisi od toga
/// šta je ranije oslobođeno. Kad se rešenja mere jedno za drugim u istom
/// procesu, ono koje je prvo dobije uredno složenu listu, a ostala sve više
/// razbacanu. Razlika ume da bude i preko 30 %. U novom procesu svako kreće
/// od iste, čiste memorije.
///
/// `id` mora da bude jedinstven za svako merenje u programu.
pub fn in_fresh_process(id: &str, measure: impl FnOnce() -> f64) -> f64 {
    const ONLY: &str = "BENCH_ONLY";
    match std::env::var(ONLY) {
        // Ovo je novi proces i njegovo merenje: ispiši broj i završi.
        Ok(wanted) if wanted == id => {
            println!("{}", measure());
            exit(0);
        }
        // Novi proces, ali tuđe merenje: preskoči.
        Ok(_) => f64::NAN,
        Err(_) => {
            let program = std::env::current_exe().expect("putanja programa");
            let output = Command::new(program)
                .env(ONLY, id)
                .output()
                .expect("novi proces");
            let text = String::from_utf8(output.stdout).expect("ispis merenja");
            let last = text.lines().last().and_then(|line| line.parse().ok());
            last.unwrap_or_else(|| panic!("merenje {id} nije uspelo"))
        }
    }
}
