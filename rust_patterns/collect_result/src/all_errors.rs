use std::fmt;

/// Jedan ispravan red cenovnika.
#[derive(Debug, PartialEq)]
pub struct Item {
    pub name: String,
    pub price: u32,
}

/// Red koji ne može da se pročita: koji je po redu i šta u njemu piše.
#[derive(Debug, PartialEq)]
pub struct BadRow {
    pub row: usize,
    pub text: String,
}

impl fmt::Display for BadRow {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "red {}: „{}“ nije artikal", self.row, self.text)
    }
}

impl std::error::Error for BadRow {}

/// Jedan red oblika „hleb 120“. Zna samo za sebe, ne i za ostale.
fn parse_row(row: usize, line: &str) -> Result<Item, BadRow> {
    let bad = || BadRow {
        row,
        text: line.to_string(),
    };
    let (name, price) = line.split_once(' ').ok_or_else(bad)?;
    let price = price.parse().map_err(|_| bad())?;
    Ok(Item {
        name: name.to_string(),
        price,
    })
}

/// Ceo cenovnik, ili svi redovi koje treba ispraviti.
pub fn import(text: &str) -> Result<Vec<Item>, Vec<BadRow>> {
    let (mut items, mut errors) = (Vec::new(), Vec::new());
    for (i, line) in text.lines().enumerate() {
        // Upitnika nema: loš red ne sme da prekine čitanje ostalih.
        match parse_row(i + 1, line) {
            Ok(item) => items.push(item),
            Err(error) => errors.push(error),
        }
    }
    // Jedna greška je dovoljna da se ispravni redovi ne predaju.
    if errors.is_empty() {
        Ok(items)
    } else {
        Err(errors)
    }
}
