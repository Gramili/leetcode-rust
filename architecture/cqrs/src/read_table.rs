/// Najviše komada u jednoj porudžbini.
pub const MAX_PIECES: u32 = 10;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Line {
    pub qty: u32,
    pub price: u32,
}

/// Porudžbina bi imala previše komada.
#[derive(Debug, PartialEq)]
pub struct TooMany;

/// Gotov red za ekran.
#[derive(Clone, Debug, PartialEq)]
pub struct Row {
    pub name: String,
    pub pieces: u32,
    pub total: u32,
}

/// Dodaj stavke na redove, kao što bi uradio i upit.
fn apply(table: &mut [Row], lines: &[(usize, Line)]) {
    for &(order, line) in lines {
        table[order].pieces += line.qty;
        table[order].total += line.qty * line.price;
    }
}

pub struct Shop {
    // Izvor istine: stavke, redom kojim su upisane.
    pub lines: Vec<(usize, Line)>,
    /// Tabela za ekran, već sabrana.
    pub table: Vec<Row>,
    /// Koliko stavki je do sada ušlo u tabelu.
    pub applied: usize,
}

impl Shop {
    /// Po jedna prazna porudžbina za svako ime.
    pub fn new(names: &[&str]) -> Self {
        let empty = |name: &&str| Row {
            name: name.to_string(),
            pieces: 0,
            total: 0,
        };
        let table = names.iter().map(empty).collect();
        Shop {
            lines: vec![],
            table,
            applied: 0,
        }
    }

    /// Upis pita izvor, nikad tabelu. Vraća verziju posle izmene.
    pub fn add(&mut self, id: usize, line: Line) -> Result<usize, TooMany> {
        let mine = self.lines.iter().filter(|(order, _)| *order == id);
        let have: u32 = mine.map(|(_, line)| line.qty).sum();
        if have + line.qty > MAX_PIECES {
            return Err(TooMany);
        }
        self.lines.push((id, line));
        Ok(self.lines.len())
    }

    /// Radi u pozadini, malo posle upisa.
    pub fn refresh(&mut self) {
        apply(&mut self.table, &self.lines[self.applied..]);
        self.applied = self.lines.len();
    }

    /// `seen` je verzija koju čitalac sigurno zna; 0 ako ništa nije menjao.
    pub fn list(&self, seen: usize) -> Vec<Row> {
        let mut screen = self.table.clone();
        if self.applied < seen {
            // Tabela još nema njegovu izmenu: dopuni iz izvora.
            apply(&mut screen, &self.lines[self.applied..]);
        }
        screen
    }
}
