use std::io::{self, BufRead, ErrorKind, Write};

/// Cena je poslednja reč u redu, na primer „hleb 120“.
fn price(line: &str) -> io::Result<u64> {
    let last = line.rsplit(' ').next().unwrap_or("");
    // Loš broj postaje greška iste vrste kao i loš disk.
    last.parse()
        .map_err(|e| io::Error::new(ErrorKind::InvalidData, e))
}

/// Čita stavke, uz svaku upiše zbir do tada, i vrati ukupan zbir.
/// Odakle se čita i kuda se piše, bira pozivalac.
pub fn report(input: impl BufRead, mut out: impl Write) -> io::Result<u64> {
    let mut total = 0;
    for line in input.lines() {
        let line = line?;
        total += price(&line)?;
        writeln!(out, "{line} -> {total}")?;
    }
    // Ako iza stoji bafer, ovde se prazni i ovde se vidi greška.
    out.flush()?;
    Ok(total)
}
