use std::error::Error;

fn read(text: &str) -> Result<u32, Box<dyn Error>> {
    // Zaboravljeno je da se skine mera.
    let n = text.parse::<u32>()?;
    Ok(n)
}

pub fn run(text: &str) -> String {
    let got = read(text);
    let Err(error) = got else {
        return String::from("broj je ispravan");
    };
    error.to_string()
}
