use std::io::{self, BufRead};

/// Koliko redova počinje sa ERR.
pub fn errors(mut log: impl BufRead) -> io::Result<usize> {
    let mut count = 0;
    let mut line = String::new();
    loop {
        // Prvo pražnjenje, da ga nijedan continue niže ne preskoči.
        line.clear();
        // Čitanje dopisuje na kraj; nula bajtova znači kraj ulaza.
        if log.read_line(&mut line)? == 0 {
            return Ok(count);
        }
        if line.starts_with("ERR") {
            count += 1;
        }
    }
}
