/// Artikal, onakav kakav stoji u bazi.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Item {
    pub price: u32,
    pub stock: u32,
}

/// Nema toliko komada. Ništa nije promenjeno.
#[derive(Debug, PartialEq)]
pub struct SoldOut;

/// Red u bazi, za jedan artikal.
pub struct Db {
    pub item: Item,
}

impl Db {
    /// `UPDATE items SET price = ? WHERE id = ?`
    /// Lager se ne pominje, pa ne može ni da se pregazi.
    pub fn set_price(&mut self, new: u32) {
        self.item.price = new;
    }

    /// `UPDATE items SET stock = stock - ?
    ///  WHERE id = ? AND stock >= ?`
    /// Računa baza, nad onim što u njoj piše u tom trenutku.
    pub fn sell(&mut self, n: u32) -> Result<(), SoldOut> {
        let left = self.item.stock.checked_sub(n).ok_or(SoldOut)?;
        self.item.stock = left;
        Ok(())
    }
}
