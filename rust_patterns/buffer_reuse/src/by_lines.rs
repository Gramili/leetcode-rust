use std::io::{self, BufRead};

/// Koliko redova počinje sa ERR.
pub fn errors(log: impl BufRead) -> io::Result<usize> {
    let mut count = 0;
    // Svaki krug donosi nov String, bez znaka za kraj reda.
    for line in log.lines() {
        if line?.starts_with("ERR") {
            count += 1;
        }
    }
    Ok(count)
}
