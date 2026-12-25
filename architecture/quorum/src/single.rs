/// Nijedna kopija se nije javila.
#[derive(Debug, PartialEq)]
pub struct Down;

/// Ista cena na više servera. Redni brojevi kopija kreću od nule.
pub struct Store {
    pub copies: Vec<u32>,
}

impl Store {
    /// Upiši svuda gde može. `up` su kopije do kojih poruka stiže.
    pub fn write(&mut self, up: &[usize], price: u32) -> Result<(), Down> {
        for &i in up {
            self.copies[i] = price;
        }
        // Potvrda stiže čim je cena bar na jednom mestu.
        if up.is_empty() { Err(Down) } else { Ok(()) }
    }

    /// Prva kopija koja se javi daje odgovor.
    pub fn read(&self, up: &[usize]) -> Result<u32, Down> {
        let first = up.first().ok_or(Down)?;
        Ok(self.copies[*first])
    }
}
