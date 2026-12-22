/// Stavka računa: naziv, iznos, i da li je stornirana.
pub type Item<'a> = (&'a str, u32, bool);

/// AbstractClass: kostur postupka i koraci koje on zove.
pub trait Export {
    /// Korak sa podrazumevanim ponašanjem: format može da ga preskoči.
    fn header(&self) -> Option<String> {
        None
    }

    /// Obavezni koraci: bez njih se format ne prevodi.
    fn row(&self, name: &str, amount: u32) -> String;
    fn footer(&self, total: u32) -> String;

    /// Template method: redosled, storno i zbir su samo ovde.
    fn export(&self, items: &[Item]) -> Vec<String> {
        let mut lines = Vec::new();
        lines.extend(self.header());
        let mut total = 0;
        for &(name, amount, canceled) in items {
            // Nijedan format ne zna da storno uopšte postoji.
            if canceled {
                continue;
            }
            total += amount;
            lines.push(self.row(name, amount));
        }
        lines.push(self.footer(total));
        lines
    }
}

/// ConcreteClass: samo ono po čemu se format razlikuje.
pub struct Csv;

impl Export for Csv {
    fn header(&self) -> Option<String> {
        Some("naziv;iznos".to_string())
    }
    fn row(&self, name: &str, amount: u32) -> String {
        format!("{name};{amount}")
    }
    fn footer(&self, total: u32) -> String {
        format!("ukupno;{total}")
    }
}

pub struct Html;

impl Export for Html {
    fn header(&self) -> Option<String> {
        Some("<ul>".to_string())
    }
    fn row(&self, name: &str, amount: u32) -> String {
        format!("<li>{name}: {amount}</li>")
    }
    fn footer(&self, total: u32) -> String {
        format!("<li>ukupno: {total}</li></ul>")
    }
}

/// Običan tekst nema zaglavlje, pa ga i ne pominje.
pub struct Text;

impl Export for Text {
    fn row(&self, name: &str, amount: u32) -> String {
        format!("{name} {amount}")
    }
    fn footer(&self, total: u32) -> String {
        format!("UKUPNO {total}")
    }
}

pub fn run(format: &str, items: &[Item]) -> Vec<String> {
    match format {
        "csv" => Csv.export(items),
        "html" => Html.export(items),
        _ => Text.export(items),
    }
}
