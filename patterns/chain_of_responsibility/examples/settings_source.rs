//! Podešavanje programa: argument, pa okruženje, pa podrazumevano.
//! Svaka karika sme da odgovori, da preda dalje ili da prekine lanac.

/// Ishod jedne karike. Greška nije isto što i „nemam“.
enum Answer {
    Found(u32),
    Pass,
    Invalid(String),
}

/// Handler: jedno mesto na kome podešavanje može da piše.
trait Source {
    fn name(&self) -> &str;
    fn lookup(&self, key: &str) -> Answer;
}

/// ConcreteHandler: parovi iz komandne linije ili okruženja.
struct Pairs {
    name: &'static str,
    values: Vec<(&'static str, &'static str)>,
}

impl Source for Pairs {
    fn name(&self) -> &str {
        self.name
    }
    fn lookup(&self, key: &str) -> Answer {
        let Some((_, text)) = self.values.iter().find(|p| p.0 == key) else {
            return Answer::Pass;
        };
        match text.parse() {
            Ok(n) => Answer::Found(n),
            // Upisano je, ali pogrešno: to se ne prećutkuje.
            Err(_) => Answer::Invalid(format!("{key}=„{text}“")),
        }
    }
}

/// ConcreteHandler: vrednosti ugrađene u program, uvek poslednje.
struct Defaults;

impl Source for Defaults {
    fn name(&self) -> &str {
        "podrazumevano"
    }
    fn lookup(&self, key: &str) -> Answer {
        match key {
            "port" => Answer::Found(8080),
            "niti" => Answer::Found(4),
            _ => Answer::Pass,
        }
    }
}

/// Prolazi kroz karike dok neka ne kaže nešto konačno.
fn resolve(chain: &[Box<dyn Source>], key: &str) -> Result<String, String> {
    for source in chain {
        let from = source.name();
        match source.lookup(key) {
            Answer::Found(n) => return Ok(format!("{n} ({from})")),
            Answer::Invalid(why) => return Err(format!("{why} ({from})")),
            Answer::Pass => {} // pita se sledeća karika
        }
    }
    Err(format!("{key}: niko ne zna"))
}

fn main() {
    // Prednost je samo redosled u ovom nizu.
    let chain: Vec<Box<dyn Source>> = vec![
        Box::new(Pairs {
            name: "argument",
            values: vec![("port", "9000")],
        }),
        Box::new(Pairs {
            name: "okruženje",
            values: vec![("port", "7000"), ("red", "sto")],
        }),
        Box::new(Defaults),
    ];
    for key in ["port", "niti", "red", "boja"] {
        println!("{key}: {:?}", resolve(&chain, key));
    }
}
