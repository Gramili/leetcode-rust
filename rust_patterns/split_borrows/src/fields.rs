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

/// Skida robu sa police i vraća njenu cenu; `None` ako je nema.
/// Potpis kaže tačno šta se menja: polica, i ništa drugo.
fn take(stock: &mut [Item], name: &str, qty: u32) -> Option<u32> {
    let mut items = stock.iter_mut();
    let item = items.find(|i| i.name == name && i.left >= qty)?;
    item.left -= qty;
    Some(item.price * qty)
}

impl Shop {
    pub fn checkout(&mut self) {
        // Pozajmljena je samo korpa. Ostala tri polja su slobodna.
        for line in &self.cart {
            match take(&mut self.stock, &line.name, line.qty) {
                Some(price) => self.total += price,
                None => self.missing.push(line.name.clone()),
            }
        }
    }
}
