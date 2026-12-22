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

/// Ceo cenovnik, ili prvi red zbog koga ga nema.
pub fn import(text: &str) -> Result<Vec<Item>, BadRow> {
    text.lines()
        .enumerate()
        // Odavde izlazi niz pojedinačnih ishoda, po jedan za svaki red.
        .map(|(i, line)| parse_row(i + 1, line))
        // Povratni tip funkcije bira šta se od njih sklapa.
        .collect()
}
