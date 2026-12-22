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

impl fmt::Display for Context {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        // Uzrok ide u rečenicu...
        write!(f, "{}: {}", self.what, self.cause)
    }
}

impl Error for Context {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        // ...a nudi se i ovde.
        Some(self.cause.as_ref())
    }
}

/// Pravi omotač oko greške nižeg sloja.
fn wrap<E: Into<Box<dyn Error>>>(what: String, cause: E) -> Context {
    Context {
        what,
        cause: cause.into(),
    }
}

/// Promet jedne prodavnice, iz njenog fajla.
fn load(shop: &str, read: Read) -> Result<u32, Context> {
    let file = format!("promet/{shop}.txt");
    let text = read(&file).map_err(|e| wrap(format!("čitam {file}"), e))?;
    let sum = text.trim().parse::<u32>();
    sum.map_err(|e| wrap(format!("broj u {file}"), e))
}

/// Zbir za ceo dan. Staje na prvoj grešci.
pub fn report(shops: &[&str], read: Read) -> Result<u32, Context> {
    let mut total = 0;
    for shop in shops {
        let sum = load(shop, read);
        total += sum.map_err(|e| wrap("dnevni izveštaj".to_string(), e))?;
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
