use std::fs::File;
use std::io::{self, BufRead, BufReader, BufWriter, ErrorKind, Write};

/// Cena je poslednja reč u redu, na primer „hleb 120“.
fn price(line: &str) -> io::Result<u64> {
    let last = line.rsplit(' ').next().unwrap_or("");
    // Loš broj postaje greška iste vrste kao i loš disk.
    last.parse()
        .map_err(|e| io::Error::new(ErrorKind::InvalidData, e))
}

/// Čita stavke, uz svaku upiše zbir do tada, i vrati ukupan zbir.
pub fn report(input: &str, output: &str) -> io::Result<u64> {
    let input = BufReader::new(File::open(input)?);
    let mut output = BufWriter::new(File::create(output)?);
    let mut total = 0;
    for line in input.lines() {
        let line = line?;
        total += price(&line)?;
        // Upis ide u bafer; disk još ništa nije dobio.
        writeln!(output, "{line} -> {total}")?;
    }
    // Bafer se prazni tek kad `output` nestane, posle ovog reda.
    Ok(total)
}
