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

/// Red u bazi, za jedan artikal.
pub struct Db {
    pub item: Item,
}

impl Db {
    /// `SELECT price, stock FROM items WHERE id = ?`
    pub fn open(&self) -> Item {
        self.item
    }

    /// `UPDATE items SET price = ?, stock = ? WHERE id = ?`
    /// Upisuju se sva polja iz obrasca, i ona koja niko nije dirao.
    pub fn save(&mut self, form: Item) {
        self.item = form;
    }
}
