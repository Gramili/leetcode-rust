//! Svaki `concepts/src/*.md` postaje dokumentacija jednog modula, pa
//! `cargo test` prevodi i izvršava sav Rust kod iz objašnjenja.

use std::{env, fs, path::Path};

fn main() {
    // Putanja se čita pri pokretanju, a ne pri prevođenju: inače bi posle
    // premeštanja projekta i dalje vodila na staro mesto.
    let root = env::var("CARGO_MANIFEST_DIR").expect("postavlja cargo");
    let dir = Path::new(&root).join("../../concepts/src");
    println!("cargo::rerun-if-changed={}", dir.display());

    let mut pages: Vec<_> = fs::read_dir(&dir)
        .expect("concepts/src postoji")
        .map(|entry| entry.expect("čitljiv fajl").path())
        .filter(|path| path.extension().is_some_and(|e| e == "md"))
        .collect();
    pages.sort();

    let modules: String = pages
        .iter()
        .map(|path| {
            let name = path
                .file_stem()
                .unwrap()
                .to_str()
                .unwrap()
                .replace('-', "_");
            format!("#[doc = include_str!({path:?})]\npub mod page_{name} {{}}\n")
        })
        .collect();
    let out = Path::new(&env::var("OUT_DIR").unwrap()).join("pages.rs");
    fs::write(out, modules).expect("upis pages.rs");
}
