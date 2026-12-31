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

/// Račun posle oba spiska, i red zbog koga je drugi odbijen.
type Outcome = Result<(Vec<String>, Option<BadRow>), BadRow>;

pub fn run(first: &str, more: &str) -> Outcome {
    // collect ume da napravi Vec, pa se korpa napravi oko njega.
    let lines = rows(first).collect::<Result<Vec<_>, _>>()?;
    let mut basket = Basket { lines };

    let refused = match rows(more).collect::<Result<Vec<_>, _>>() {
        Ok(checked) => {
            for line in checked {
                basket.add(line);
            }
            None
        }
        Err(bad) => Some(bad),
    };
    Ok((basket.bill(), refused))
}
