use std::collections::BTreeMap;

/// Zahtev nije uspeo.
#[derive(Debug, PartialEq)]
pub enum Fault {
    NoColumn(&'static str),
    /// Kolona postoji, ali za ovog kupca još nije popunjena.
    Empty,
}

pub type Outcome<T> = Result<T, Fault>;

/// Kolona; prazno je kod kupaca za koje broj još nije upisan.
pub type Values = Vec<Option<u32>>;

/// Tabela kupaca: ime kolone, pa vrednost za svakog kupca redom.
pub struct Table {
    pub columns: BTreeMap<&'static str, Values>,
    pub customers: usize,
}

impl Table {
    fn column(&mut self, name: &'static str) -> Outcome<&mut Values> {
        self.columns.get_mut(name).ok_or(Fault::NoColumn(name))
    }

    /// Širenje: nova kolona je prazna, a stara ostaje kakva je.
    pub fn expand(&mut self) {
        let empty = vec![None; self.customers];
        self.columns.insert("contact", empty);
    }

    /// Prepis svih redova, i onih koji već imaju neku vrednost.
    pub fn backfill(&mut self) -> Outcome<()> {
        let current = self.column("phone")?.clone();
        *self.column("contact")? = current;
        Ok(())
    }

    /// Sužavanje: stare kolone više nema.
    pub fn contract(&mut self) {
        self.columns.remove("phone");
    }
}

/// Četiri izdanja programa. Razlikuju se samo po tome koje kolone diraju.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Version {
    V1,
    V2,
    V3,
    V4,
}

impl Version {
    /// U koje kolone piše.
    pub fn writes(self) -> &'static [&'static str] {
        match self {
            Self::V1 => &["phone"],
            Self::V2 | Self::V3 => &["phone", "contact"],
            Self::V4 => &["contact"],
        }
    }

    /// Iz koje kolone čita.
    pub fn reads(self) -> &'static str {
        match self {
            Self::V1 | Self::V2 => "phone",
            Self::V3 | Self::V4 => "contact",
        }
    }

    pub fn write(self, db: &mut Table, who: usize, v: u32) -> Outcome<()> {
        // U pravoj bazi je ovo jedna naredba, pa kolone idu zajedno.
        for name in self.writes() {
            db.column(name)?[who] = Some(v);
        }
        Ok(())
    }

    pub fn read(self, db: &mut Table, who: usize) -> Outcome<u32> {
        db.column(self.reads())?[who].ok_or(Fault::Empty)
    }
}
