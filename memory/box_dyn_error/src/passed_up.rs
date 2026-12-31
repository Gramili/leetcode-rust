use std::error::Error;
use std::num::ParseIntError;

fn number(text: &str) -> Result<u32, Box<dyn Error>> {
    let n = text.parse::<u32>()?;
    Ok(n)
}

fn twice(text: &str) -> Result<u32, Box<dyn Error>> {
    // Greška je već u Box-u, pa je upitnik samo prosledi.
    let n = number(text)?;
    Ok(2 * n)
}

pub fn run(text: &str) -> String {
    let Err(error) = twice(text) else {
        return String::from("broj je ispravan");
    };
    format!("{}", error.is::<ParseIntError>())
}
