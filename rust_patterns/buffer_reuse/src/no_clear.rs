use std::io::{self, BufRead};

/// Koliko redova počinje sa ERR. POGREŠNO: bafer se ne prazni.
pub fn errors(mut log: impl BufRead) -> io::Result<usize> {
    let mut count = 0;
    let mut line = String::new();
    // Nula pročitanih bajtova znači kraj.
    while log.read_line(&mut line)? > 0 {
        // Ovde line sadrži sve dosadašnje redove, a ne samo poslednji.
        if line.starts_with("ERR") {
            count += 1;
        }
    }
    Ok(count)
}
