/// Artikal i koliko komada je očitano.
#[derive(Debug, PartialEq)]
pub struct Line {
    pub name: String,
    pub pieces: u32,
}

/// Red koji nije „artikal broj“.
#[derive(Debug, PartialEq)]
pub struct BadRow(pub String);

/// Korpa: svaki artikal najviše jednom, redom kojim je stigao.
#[derive(Default)]
pub struct Basket {
    lines: Vec<Line>,
}

impl Basket {
    /// Jedino mesto sa pravilom: isti artikal ide u isti red.
    pub fn add(&mut self, new: Line) {
        match self.lines.iter_mut().find(|l| l.name == new.name) {
            Some(same) => same.pieces += new.pieces,
            None => self.lines.push(new),
        }
    }

    /// Redovi računa; od tri ista komada ide popust.
    pub fn bill(&self) -> Vec<String> {
        let row = |l: &Line| {
            let note = if l.pieces >= 3 { " popust" } else { "" };
            format!("{} {}{note}", l.name, l.pieces)
        };
        self.lines.iter().map(row).collect()
    }
}

/// Redovi teksta kao „hleb 2, mleko 1“, svaki sa svojim ishodom.
fn rows(text: &str) -> impl Iterator<Item = Result<Line, BadRow>> + '_ {
    text.split(',').map(|row| {
        let bad = || BadRow(row.trim().to_string());
        let (name, count) = row.trim().split_once(' ').ok_or_else(bad)?;
        let pieces = count.parse().map_err(|_| bad())?;
        let name = name.to_string();
        Ok(Line { name, pieces })
    })
}

/// Red po red u korpu; staje na prvom lošem.
fn scan(basket: &mut Basket, text: &str) -> Result<(), BadRow> {
    for row in rows(text) {
        // Loš red izlazi odavde, a ono pre njega je već u korpi.
        basket.add(row?);
    }
    Ok(())
}

/// Račun posle oba spiska, i red zbog koga je drugi odbijen.
type Outcome = Result<(Vec<String>, Option<BadRow>), BadRow>;

pub fn run(first: &str, more: &str) -> Outcome {
    let mut basket = Basket::default();
    scan(&mut basket, first)?;
    let refused = scan(&mut basket, more).err();
    Ok((basket.bill(), refused))
}
