use std::error::Error;
use std::thread;

fn read(text: &str) -> Result<u32, Box<dyn Error>> {
    let n = text.parse::<u32>()?;
    Ok(n)
}

pub fn run(text: &str) -> String {
    let own = String::from(text);
    // Rezultat niti treba da pređe na stack prve niti.
    let other = thread::spawn(move || read(&own));
    let got = other.join().unwrap();
    format!("{got:?}")
}
