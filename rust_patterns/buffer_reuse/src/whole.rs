use std::io::{self, BufRead};

/// Koliko redova počinje sa ERR.
pub fn errors(mut log: impl BufRead) -> io::Result<usize> {
    let mut text = String::new();
    // Ceo ulaz odjednom; mora da stane u memoriju.
    log.read_to_string(&mut text)?;
    // Redovi su pogledi u text, bez svojih slova.
    Ok(text.lines().filter(|line| line.starts_with("ERR")).count())
}
