use std::error::Error;
use std::io;

/// Čita fajl po imenu, na primer `std::fs::read_to_string`.
pub type Read<'a> = &'a dyn Fn(&str) -> io::Result<String>;

/// Promet jedne prodavnice, iz njenog fajla.
fn load(shop: &str, read: Read) -> Result<u32, Box<dyn Error>> {
    let text = read(&format!("promet/{shop}.txt"))?;
    Ok(text.trim().parse()?)
}

/// Zbir za ceo dan. Staje na prvoj grešci.
pub fn report(shops: &[&str], read: Read) -> Result<u32, Box<dyn Error>> {
    let mut total = 0;
    for shop in shops {
        total += load(shop, read)?;
    }
    Ok(total)
}
