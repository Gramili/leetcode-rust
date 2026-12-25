use std::collections::BTreeMap;

/// U tabeli nema kolone sa tim imenom.
#[derive(Debug, PartialEq)]
pub struct NoColumn(pub &'static str);

pub type Outcome<T> = Result<T, NoColumn>;

/// Tabela kupaca: ime kolone, pa vrednost za svakog kupca redom.
pub struct Table {
    pub columns: BTreeMap<&'static str, Vec<u32>>,
}

impl Table {
    fn column(&mut self, name: &'static str) -> Outcome<&mut Vec<u32>> {
        self.columns.get_mut(name).ok_or(NoColumn(name))
    }

    /// Jedna naredba bazi, i kolona ima novo ime.
    pub fn rename(&mut self, from: &'static str, to: &'static str) {
        if let Some(values) = self.columns.remove(from) {
            self.columns.insert(to, values);
        }
    }
}

/// Program zna jedno ime kolone, ono sa kojim je preveden.
#[derive(Clone, Copy)]
pub enum Version {
    Old,
    New,
}

impl Version {
    fn name(self) -> &'static str {
        match self {
            Self::Old => "phone",
            Self::New => "contact",
        }
    }

    pub fn write(self, db: &mut Table, who: usize, v: u32) -> Outcome<()> {
        // Ako kolona nosi drugo ime, zahtev kupca propada ovde.
        db.column(self.name())?[who] = v;
        Ok(())
    }

    pub fn read(self, db: &mut Table, who: usize) -> Outcome<u32> {
        Ok(db.column(self.name())?[who])
    }
}
