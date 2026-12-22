/// Red iz korpe: šta se kupuje i koliko.
#[derive(Clone)]
pub struct Line {
    pub name: String,
    pub qty: u32,
}

/// Artikal na polici.
pub struct Item {
    pub name: String,
    pub left: u32,
    pub price: u32,
}

/// Polica je zaseban tip, pa njene metode pozajmljuju samo nju.
pub struct Shelf {
    pub items: Vec<Item>,
}

impl Shelf {
    /// Skida robu sa police i vraća njenu cenu; `None` ako je nema.
    pub fn take(&mut self, name: &str, qty: u32) -> Option<u32> {
        let mut items = self.items.iter_mut();
        let item = items.find(|i| i.name == name && i.left >= qty)?;
        item.left -= qty;
        Some(item.price * qty)
    }
}

pub struct Shop {
    pub cart: Vec<Line>,
    pub stock: Shelf,
    pub total: u32,
    pub missing: Vec<String>,
}

impl Shop {
    pub fn checkout(&mut self) {
        for line in &self.cart {
            // Ovo je &mut self police, a ne prodavnice.
            match self.stock.take(&line.name, line.qty) {
                Some(price) => self.total += price,
                None => self.missing.push(line.name.clone()),
            }
        }
    }
}
