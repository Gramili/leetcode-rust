use std::sync::Mutex;

/// Artikal, onakav kakav se vidi u obrascu na ekranu.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Item {
    pub price: u32,
    pub stock: u32,
}

/// Šta radnik menja u otvorenom obrascu.
#[derive(Clone, Copy)]
pub enum Change {
    Price(u32),
    Sold(u32),
}

impl Change {
    /// Obrazac posle izmene; `None` ako nema toliko komada.
    pub fn apply(self, mut form: Item) -> Option<Item> {
        match self {
            Change::Price(new) => form.price = new,
            Change::Sold(n) => form.stock = form.stock.checked_sub(n)?,
        }
        Some(form)
    }
}

/// Red u bazi: artikal, i koliko puta je do sada upisan.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Row {
    pub item: Item,
    pub version: u32,
}

/// Tabela u bazi, ovde sa jednim redom.
pub type Table = Mutex<Row>;

/// Neko je upisao posle otvaranja. Ništa nije promenjeno.
#[derive(Debug, PartialEq)]
pub struct Conflict;

/// Zašto izmena nije prošla ni posle ponavljanja.
#[derive(Debug, PartialEq)]
pub enum Refused {
    SoldOut,
    TooBusy,
}

/// `SELECT price, stock, version FROM items WHERE id = ?`
pub fn open(db: &Table) -> Row {
    *db.lock().unwrap()
}

/// `UPDATE items SET price = ?, stock = ?, version = version + 1
///  WHERE id = ? AND version = ?`
pub fn save(db: &Table, seen: u32, item: Item) -> Result<(), Conflict> {
    // Brava traje koliko i jedna naredba u bazi, ne koliko obrazac.
    let mut row = db.lock().unwrap();
    if row.version != seen {
        // Baza ovde ne javlja grešku, nego „izmenjeno redova: 0“.
        return Err(Conflict);
    }
    let version = seen + 1;
    *row = Row { item, version };
    Ok(())
}

pub const TRIES: u32 = 3;

/// Čuva izmenu. Posle sukoba uzme novo stanje i izmenu primeni na
/// njega, a ne na staro. Vraća broj pokušaja.
pub fn edit(db: &Table, old: Row, change: Change) -> Result<u32, Refused> {
    let mut seen = old;
    for tries in 1..=TRIES {
        let form = change.apply(seen.item).ok_or(Refused::SoldOut)?;
        if save(db, seen.version, form).is_ok() {
            return Ok(tries);
        }
        seen = open(db);
    }
    Err(Refused::TooBusy)
}
