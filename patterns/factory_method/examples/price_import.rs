//! Uvoz cenovnika: za svaki fajl treba nov parser, jer parser pamti
//! gde je u tom fajlu cena.

/// Product: čita red po red i između redova sme nešto da zapamti.
trait Parser {
    fn price(&mut self, line: &str) -> Option<u32>;
}

/// Creator: vrsta cenovnika.
trait Importer {
    /// Factory method: nov parser, bez sećanja na prethodni fajl.
    fn parser(&self) -> Box<dyn Parser>;

    /// Zajednički posao: zbir cena i broj redova bez cene.
    fn import(&self, name: &str, text: &str) {
        let mut parser = self.parser();
        let (mut sum, mut other) = (0, 0);
        for line in text.lines() {
            match parser.price(line) {
                Some(price) => sum += price,
                None => other += 1,
            }
        }
        println!("{name}: zbir {sum}, redova bez cene {other}");
    }
}

/// ConcreteProduct: redosled kolona sazna iz prvog reda.
struct CsvParser {
    price_at: Option<usize>,
}

impl Parser for CsvParser {
    fn price(&mut self, line: &str) -> Option<u32> {
        let mut cells = line.split(',');
        match self.price_at {
            Some(at) => cells.nth(at)?.parse().ok(),
            None => {
                self.price_at = cells.position(|c| c == "cena");
                None
            }
        }
    }
}

/// ConcreteProduct: `naziv=cena`, nema šta da pamti.
struct PairParser;

impl Parser for PairParser {
    fn price(&mut self, line: &str) -> Option<u32> {
        line.split_once('=')?.1.parse().ok()
    }
}

struct CsvImporter;
impl Importer for CsvImporter {
    fn parser(&self) -> Box<dyn Parser> {
        Box::new(CsvParser { price_at: None })
    }
}

struct PairImporter;
impl Importer for PairImporter {
    fn parser(&self) -> Box<dyn Parser> {
        Box::new(PairParser)
    }
}

/// Nastavak fajla bira vrstu, jednom.
fn importer_for(name: &str) -> Option<Box<dyn Importer>> {
    match name.rsplit_once('.')?.1 {
        "csv" => Some(Box::new(CsvImporter)),
        "txt" => Some(Box::new(PairImporter)),
        _ => None,
    }
}

fn main() {
    let files = [
        ("a.csv", "naziv,cena\nhleb,110\nmleko,130"),
        ("b.csv", "cena,naziv\n90,so"),
        ("c.txt", "# ručno uneto\nčaj=240"),
        ("d.pdf", ""),
    ];
    for (name, text) in files {
        match importer_for(name) {
            Some(importer) => importer.import(name, text),
            None => println!("{name}: nepoznata vrsta"),
        }
    }
}
