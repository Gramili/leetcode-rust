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

/// Red u bazi, i ko ga trenutno drži zaključanog.
pub struct Db {
    pub item: Item,
    pub held: Option<char>,
}

/// Zapis drži neko drugi, pa se čeka.
#[derive(Debug, PartialEq)]
pub struct Busy(pub char);

/// Čuva neko ko zapis ne drži.
#[derive(Debug, PartialEq)]
pub struct NotHeld;

impl Db {
    /// `SELECT price, stock FROM items WHERE id = ? FOR UPDATE`
    /// Prava baza ovde čeka; model vrati ko drži, da se to vidi.
    pub fn open(&mut self, who: char) -> Result<Item, Busy> {
        if let Some(other) = self.held {
            return Err(Busy(other));
        }
        self.held = Some(who);
        Ok(self.item)
    }

    /// `UPDATE items SET price = ?, stock = ? WHERE id = ?`, pa `COMMIT`
    pub fn save(&mut self, who: char, form: Item) -> Result<(), NotHeld> {
        if self.held != Some(who) {
            return Err(NotHeld);
        }
        self.item = form;
        // Kraj transakcije pušta bravu, i sledeći može da otvori.
        self.held = None;
        Ok(())
    }
}
