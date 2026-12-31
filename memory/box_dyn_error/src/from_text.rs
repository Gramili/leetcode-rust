use std::error::Error;
use std::num::ParseIntError;

fn check(text: &str) -> Result<usize, Box<dyn Error>> {
    if text.contains(' ') {
        return Err("ima razmak".into());
    }
    Ok(text.len())
}

pub fn run(text: &str) -> String {
    let Err(error) = check(text) else {
        return String::from("bez razmaka");
    };
    // Rečenica je sve što se zna; tip se nema čime porediti.
    let known = error.is::<ParseIntError>();
    format!("{error} {known}")
}
