/// Program ne radi, pa zahtev nema ko da primi.
#[derive(Debug, PartialEq)]
pub struct Closed;

/// Tabela kupaca sa jednom kolonom, i njeno trenutno ime.
pub struct Table {
    pub column: &'static str,
    pub values: Vec<u32>,
}

/// Ceo sistem: tabela, i program koji radi ili ne radi.
pub struct Shop {
    pub db: Table,
    pub open: bool,
}

impl Shop {
    /// Gase se svi serveri, i tek onda se dira tabela.
    pub fn stop(&mut self) {
        self.open = false;
    }

    /// Niko ne čita i ne piše, pa ime može da se promeni odjednom.
    pub fn rename(&mut self, to: &'static str) {
        self.db.column = to;
    }

    /// Svi serveri kreću zajedno, sa novim programom.
    pub fn start(&mut self) {
        self.open = true;
    }

    pub fn write(&mut self, who: usize, v: u32) -> Result<(), Closed> {
        if !self.open {
            return Err(Closed);
        }
        self.db.values[who] = v;
        Ok(())
    }

    pub fn read(&self, who: usize) -> Result<u32, Closed> {
        if !self.open {
            return Err(Closed);
        }
        Ok(self.db.values[who])
    }
}
