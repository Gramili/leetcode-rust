use std::fs::{self, File};
use std::io::{BufWriter, ErrorKind::AlreadyExists, Write};
use std::path::{Path, PathBuf};
use std::process;

/// Dok fajl postoji, drugi izvoz ne sme da počne.
struct Lock(PathBuf);

impl Drop for Lock {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

/// Poruka i kod, sa bilo kog mesta u programu.
fn fail(code: i32, text: &str) -> ! {
    eprintln!("izvoz: {text}");
    process::exit(code)
}

pub fn main() {
    // Radni folder je prvi argument programa.
    let dir = std::env::args_os().nth(1).unwrap_or_default();
    let dir = Path::new(&dir);
    let path = dir.join("izvoz.lock");
    match File::create_new(&path) {
        Ok(_) => {}
        Err(e) if e.kind() == AlreadyExists => fail(3, "drugi izvoz radi"),
        Err(_) => fail(4, "izvoz.lock ne može da se napravi"),
    }
    let _lock = Lock(path);

    let Ok(input) = fs::read_to_string(dir.join("ulaz.txt")) else {
        fail(4, "ulaz.txt ne može da se pročita");
    };
    let Ok(file) = File::create(dir.join("izvestaj.txt")) else {
        fail(4, "izvestaj.txt ne može da se napravi");
    };
    let mut out = BufWriter::new(file);
    for (i, line) in input.lines().enumerate() {
        // Najkraći put do izlaza, pravo iz sredine petlje.
        let Some((name, amount)) = parse(line) else {
            fail(2, &format!("red {} nije ispravan", i + 1));
        };
        if writeln!(out, "{name}: {amount}").is_err() {
            fail(4, "red ne može da se upiše");
        }
    }
    if out.flush().is_err() {
        fail(4, "izveštaj ne može da se dovrši");
    }
}

fn parse(line: &str) -> Option<(&str, u32)> {
    let (name, amount) = line.split_once(' ')?;
    Some((name, amount.parse().ok()?))
}
