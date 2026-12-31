use std::fs::{self, File};
use std::io::{self, BufWriter, ErrorKind::AlreadyExists, Write};
use std::path::{Path, PathBuf};

/// Dok fajl postoji, drugi izvoz ne sme da počne.
struct Lock(PathBuf);

impl Lock {
    fn take(path: PathBuf) -> Result<Lock, Failure> {
        match File::create_new(&path) {
            Ok(_) => Ok(Lock(path)),
            Err(e) if e.kind() == AlreadyExists => Err(Failure::Busy),
            Err(e) => Err(Failure::Io(e)),
        }
    }
}

impl Drop for Lock {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

// Poruku ispisuje jezik sam, iz oblika koji daje Debug.
#[derive(Debug)]
pub enum Failure {
    BadRow(usize),
    Busy,
    Io(io::Error),
}

impl From<io::Error> for Failure {
    fn from(e: io::Error) -> Self {
        Failure::Io(e)
    }
}

pub fn main() -> Result<(), Failure> {
    // Radni folder je prvi argument programa.
    let dir = std::env::args_os().nth(1).unwrap_or_default();
    export(Path::new(&dir))
}

fn export(dir: &Path) -> Result<(), Failure> {
    let _lock = Lock::take(dir.join("izvoz.lock"))?;
    let input = fs::read_to_string(dir.join("ulaz.txt"))?;
    let mut out = BufWriter::new(File::create(dir.join("izvestaj.txt"))?);
    for (i, line) in input.lines().enumerate() {
        // Upitnik izlazi iz funkcije, a ne iz programa.
        let (name, amount) = parse(line).ok_or(Failure::BadRow(i + 1))?;
        writeln!(out, "{name}: {amount}")?;
    }
    out.flush()?;
    Ok(())
}

fn parse(line: &str) -> Option<(&str, u32)> {
    let (name, amount) = line.split_once(' ')?;
    Some((name, amount.parse().ok()?))
}
