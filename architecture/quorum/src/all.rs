/// Bar jedna potrebna kopija se nije javila.
#[derive(Debug, PartialEq)]
pub struct Down;

/// Ista cena na više servera. Redni brojevi kopija kreću od nule.
pub struct Store {
    pub copies: Vec<u32>,
}

impl Store {
    /// Upiši u sve kopije, ili ni u jednu. `up` su one koje se javljaju.
    pub fn write(&mut self, up: &[usize], price: u32) -> Result<(), Down> {
        // Prvo provera, da se ne bi stalo na pola upisa.
        if up.len() < self.copies.len() {
            return Err(Down);
        }
        self.copies.fill(price);
        Ok(())
    }

    /// Sve kopije su iste, pa je dovoljna bilo koja.
    pub fn read(&self, up: &[usize]) -> Result<u32, Down> {
        let first = up.first().ok_or(Down)?;
        Ok(self.copies[*first])
    }
}
