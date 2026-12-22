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

/// Jedini oblik porudžbine u programu: i za izmenu i za ekran.
pub struct Order {
    pub customer: usize,
    pub lines: Vec<Line>,
}

impl Order {
    pub fn pieces(&self) -> u32 {
        self.lines.iter().map(|line| line.qty).sum()
    }

    pub fn total(&self) -> u32 {
        self.lines.iter().map(|line| line.qty * line.price).sum()
    }

    /// Pravilo: zbog njega izmena mora da vidi sve stavke.
    pub fn add(&mut self, line: Line) -> Result<(), TooMany> {
        if self.pieces() + line.qty > MAX_PIECES {
            return Err(TooMany);
        }
        self.lines.push(line);
        Ok(())
    }
}

/// Baza: tri tabele, i brojači upita i redova koji iz nje izađu.
#[derive(Default)]
pub struct Db {
    pub customers: Vec<String>,
    // Za svaku porudžbinu redni broj kupca.
    pub orders: Vec<usize>,
    // Stavka i broj porudžbine kojoj pripada.
    pub lines: Vec<(usize, Line)>,
    pub queries: usize,
    pub rows: usize,
}

impl Db {
    fn name(&mut self, customer: usize) -> String {
        self.queries += 1;
        self.rows += 1;
        self.customers[customer].clone()
    }

    fn lines_of(&mut self, id: usize) -> Vec<Line> {
        let mine = self.lines.iter().filter(|(order, _)| *order == id);
        let lines: Vec<Line> = mine.map(|(_, line)| *line).collect();
        self.queries += 1;
        self.rows += lines.len();
        lines
    }

    fn all_orders(&mut self) -> Vec<usize> {
        self.queries += 1;
        self.rows += self.orders.len();
        self.orders.clone()
    }
}

/// Izmena: učitaj porudžbinu, pitaj pravilo, sačuvaj.
pub fn add_line(db: &mut Db, id: usize, line: Line) -> Result<(), TooMany> {
    let customer = db.orders[id];
    let mut order = Order {
        customer,
        lines: db.lines_of(id),
    };
    order.add(line)?;
    db.lines.push((id, line));
    Ok(())
}

/// Red na ekranu: ime, broj komada i iznos.
pub type Row = (String, u32, u32);

/// Ekran: svaka porudžbina se učita cela, pa se od nje uzme zbir.
pub fn list(db: &mut Db) -> Vec<Row> {
    let mut screen = vec![];
    for (id, customer) in db.all_orders().into_iter().enumerate() {
        let order = Order {
            customer,
            lines: db.lines_of(id),
        };
        let name = db.name(order.customer);
        screen.push((name, order.pieces(), order.total()));
    }
    screen
}
