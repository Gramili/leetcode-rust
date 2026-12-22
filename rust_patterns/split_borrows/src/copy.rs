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

pub struct Shop {
    pub cart: Vec<Line>,
    pub stock: Vec<Item>,
    pub total: u32,
    pub missing: Vec<String>,
}

impl Shop {
    /// Skida robu sa police i vraća njenu cenu; `None` ako je nema.
    fn take(&mut self, name: &str, qty: u32) -> Option<u32> {
        // Dira se samo stock, ali to se iz potpisa ne vidi.
        let mut items = self.stock.iter_mut();
        let item = items.find(|i| i.name == name && i.left >= qty)?;
        item.left -= qty;
        Some(item.price * qty)
    }

    pub fn checkout(&mut self) {
        // Petlja nad self.cart ne bi dozvolila poziv ispod, pa kopija.
        let lines = self.cart.clone();
        for line in &lines {
            match self.take(&line.name, line.qty) {
                Some(price) => self.total += price,
                None => self.missing.push(line.name.clone()),
            }
        }
    }
}
