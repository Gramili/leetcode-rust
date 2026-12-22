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

/// Baza: tri tabele, i brojači upita i redova koji iz nje izađu.
#[derive(Default)]
pub struct Db {
    pub customers: Vec<String>,
    pub orders: Vec<usize>,
    pub lines: Vec<(usize, Line)>,
    pub queries: usize,
    pub rows: usize,
}

/// Oblik za upis: stavke jedne porudžbine i pravilo. Imena nema.
pub struct Order {
    pub lines: Vec<Line>,
}

impl Order {
    pub fn add(&mut self, line: Line) -> Result<(), TooMany> {
        let have: u32 = self.lines.iter().map(|line| line.qty).sum();
        if have + line.qty > MAX_PIECES {
            return Err(TooMany);
        }
        self.lines.push(line);
        Ok(())
    }
}

pub fn add_line(db: &mut Db, id: usize, line: Line) -> Result<(), TooMany> {
    let mine = db.lines.iter().filter(|(order, _)| *order == id);
    let mut order = Order {
        lines: mine.map(|(_, l)| *l).collect(),
    };
    db.queries += 1;
    db.rows += order.lines.len();
    order.add(line)?;
    db.lines.push((id, line));
    Ok(())
}

/// Oblik za čitanje: tačno ono što piše na ekranu, i bez pravila.
#[derive(Clone, Debug, PartialEq)]
pub struct Row {
    pub name: String,
    pub pieces: u32,
    pub total: u32,
}

/// U SQL-u je ovo jedan `SELECT` sa `JOIN` i `GROUP BY`.
/// Petlje ispod su posao baze; u program stižu samo gotovi redovi.
pub fn list(db: &mut Db) -> Vec<Row> {
    let names = db.orders.iter().map(|&c| db.customers[c].clone());
    let mut screen: Vec<Row> = names
        .map(|name| Row {
            name,
            pieces: 0,
            total: 0,
        })
        .collect();
    for &(order, line) in &db.lines {
        screen[order].pieces += line.qty;
        screen[order].total += line.qty * line.price;
    }
    db.queries += 1;
    db.rows += screen.len();
    screen
}
