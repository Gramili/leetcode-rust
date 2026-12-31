use std::fmt;
use std::fs::{self, File};
use std::io::{self, BufWriter, ErrorKind::AlreadyExists, Write};
use std::path::{Path, PathBuf};
use std::process::ExitCode;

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

enum Failure {
    BadRow(usize),
    Busy,
    Io(io::Error),
}

impl Failure {
    /// Dogovor sa skriptom: 2 popravi ulaz, 3 probaj kasnije.
    fn code(&self) -> u8 {
        match self {
            Failure::BadRow(_) => 2,
            Failure::Busy => 3,
            Failure::Io(_) => 4,
        }
    }
}

impl fmt::Display for Failure {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Failure::BadRow(n) => write!(f, "red {n} nije ispravan"),
            Failure::Busy => f.write_str("drugi izvoz radi"),
            Failure::Io(e) => write!(f, "fajl: {e}"),
        }
    }
}

impl From<io::Error> for Failure {
    fn from(e: io::Error) -> Self {
        Failure::Io(e)
    }
}

pub fn main() -> ExitCode {
    // Radni folder je prvi argument programa.
    let dir = std::env::args_os().nth(1).unwrap_or_default();
    // Kad se `export` vrati, sve njegovo je već počišćeno.
    match export(Path::new(&dir)) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("izvoz: {e}");
            ExitCode::from(e.code())
        }
    }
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
