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

/// Dopuna postojeće korpe.
impl Extend<Line> for Basket {
    fn extend<I: IntoIterator<Item = Line>>(&mut self, lines: I) {
        for line in lines {
            self.add(line);
        }
    }
}

/// Nova korpa: prazna, pa dopunjena istim putem.
impl FromIterator<Line> for Basket {
    fn from_iter<I: IntoIterator<Item = Line>>(lines: I) -> Self {
        let mut basket = Basket::default();
        basket.extend(lines);
        basket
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

/// Račun posle oba spiska, i red zbog koga je drugi odbijen.
type Outcome = Result<(Vec<String>, Option<BadRow>), BadRow>;

pub fn run(first: &str, more: &str) -> Outcome {
    // Korpa nastaje samo ako su svi redovi ispravni.
    let mut basket = rows(first).collect::<Result<Basket, _>>()?;

    // Dopuna ne ume da odbije red, pa se prvo sve proveri.
    let refused = match rows(more).collect::<Result<Vec<_>, _>>() {
        Ok(checked) => {
            basket.extend(checked);
            None
        }
        Err(bad) => Some(bad),
    };
    Ok((basket.bill(), refused))
}
