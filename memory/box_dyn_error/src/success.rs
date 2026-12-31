use std::error::Error;
use std::mem::size_of_val;

fn read(text: &str) -> Result<u32, Box<dyn Error>> {
    let first = text.split(' ').next().unwrap_or("");
    let n = first.parse::<u32>()?;
    Ok(n)
}

pub fn run(text: &str) -> String {
    let got = read(text);
    // Isto mesto na stack-u služi i za broj i za grešku.
    let size = size_of_val(&got);
    match got {
        Ok(n) => format!("{n} {size}"),
        Err(error) => error.to_string(),
    }
}
