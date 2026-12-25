/// Cena, i verzija kojom je upisana. Veća verzija je novija.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Entry {
    pub version: u32,
    pub price: u32,
}

/// Javilo se premalo kopija; `got` je koliko ih je bilo.
#[derive(Debug, PartialEq)]
pub struct TooFew {
    pub got: usize,
}

pub type Outcome = Result<(), TooFew>;

/// Ista cena na više servera. Redni brojevi kopija kreću od nule.
pub struct Store {
    pub copies: Vec<Entry>,
}

impl Store {
    /// Više od polovine. Dve takve grupe uvek imaju zajedničku kopiju.
    pub fn majority(&self) -> usize {
        self.copies.len() / 2 + 1
    }

    fn enough(&self, got: usize) -> Outcome {
        if got < self.majority() {
            return Err(TooFew { got });
        }
        Ok(())
    }

    /// Upis je potvrđen tek kad ga ima većina kopija.
    pub fn write(&mut self, up: &[usize], new: Entry) -> Outcome {
        let mut accepted = 0;
        for &i in up {
            let copy = &mut self.copies[i];
            // Zakasnela stara poruka ne sme preko novije cene.
            if new.version > copy.version {
                *copy = new;
            }
            // Broji se i ponovljena poruka: cena je već tu.
            accepted += usize::from(*copy == new);
        }
        // Kad ih je premalo, ono što je upisano ipak ostaje upisano.
        self.enough(accepted)
    }

    /// Pitaj većinu, uzmi najnovije, i dopuni kopije koje kasne.
    pub fn read(&mut self, up: &[usize]) -> Result<Entry, TooFew> {
        self.enough(up.len())?;
        let asked = &up[..self.majority()];
        let mut newest = self.copies[asked[0]];
        for &i in asked {
            if self.copies[i].version > newest.version {
                newest = self.copies[i];
            }
        }
        // Tek posle ovoga odgovor stoji kod većine.
        for &i in asked {
            self.copies[i] = newest;
        }
        Ok(newest)
    }
}
