use std::error::Error;
use std::fmt;
use std::io;

/// Čita fajl po imenu, na primer `std::fs::read_to_string`.
pub type Read<'a> = &'a dyn Fn(&str) -> io::Result<String>;

/// Šta se radilo, i zbog čega nije uspelo.
#[derive(Debug)]
pub struct Context {
    what: String,
    cause: Box<dyn Error>,
}

/// Rečenica samo za ovaj sloj. O uzroku ne govori.
impl fmt::Display for Context {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str(&self.what)
    }
}

impl Error for Context {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        Some(self.cause.as_ref())
    }
}

/// Dodaje opis svakom `Result`-u čija je greška prava greška.
pub trait WithContext<T> {
    fn context(self, what: impl FnOnce() -> String) -> Result<T, Context>;
}

impl<T, E: Into<Box<dyn Error>>> WithContext<T> for Result<T, E> {
    fn context(self, what: impl FnOnce() -> String) -> Result<T, Context> {
        // Opis se sastavlja samo kad greške ima.
        self.map_err(|e| Context {
            what: what(),
            cause: e.into(),
        })
    }
}

/// Promet jedne prodavnice, iz njenog fajla.
fn load(shop: &str, read: Read) -> Result<u32, Context> {
    let file = format!("promet/{shop}.txt");
    let text = read(&file).context(|| format!("čitam {file}"))?;
    text.trim().parse().context(|| format!("broj u {file}"))
}

/// Zbir za ceo dan. Staje na prvoj grešci.
pub fn report(shops: &[&str], read: Read) -> Result<u32, Context> {
    let mut total = 0;
    for shop in shops {
        total += load(shop, read).context(|| "dnevni izveštaj".into())?;
    }
    Ok(total)
}

/// Greška i svi njeni uzroci, u jednom redu.
pub fn explain(error: &dyn Error) -> String {
    let mut line = error.to_string();
    let mut next = error.source();
    while let Some(cause) = next {
        line += &format!(": {cause}");
        next = cause.source();
    }
    line
}
