/// Program je pao. Memorija je nestala; ostalo je ono što je na disku.
#[derive(Debug, PartialEq)]
pub struct Crash;

/// Urađeno do kraja, ili prekinuto padom.
pub type Done = Result<(), Crash>;

/// Struja: nestane posle zadatog broja upisa na disk, jednom.
#[derive(Default)]
pub struct Power {
    /// Koliko upisa prođe pre pada; `None` znači da pada nema.
    pub left: Option<u32>,
    /// Koliko je brojeva do sada upisano na disk.
    pub written: u32,
}

impl Power {
    /// Zove se pre svakog upisa. Disk piše broj po broj.
    pub fn step(&mut self) -> Done {
        if self.left == Some(0) {
            // Posle ponovnog pokretanja struje opet ima.
            self.left = None;
            return Err(Crash);
        }
        self.left = self.left.map(|n| n - 1);
        self.written += 1;
        Ok(())
    }
}

/// Zapis: račun, nov iznos, račun, nov iznos, i kontrolni zbir.
pub const RECORD: usize = 5;

/// Zbir zavisi od svakog broja, od redosleda i od kruga dnevnika.
fn checksum(round: u32, body: &[u32]) -> u32 {
    let mix = |sum: u32, w: &u32| sum.wrapping_mul(31).wrapping_add(*w);
    body.iter().fold(round, mix)
}

/// Banka sa dnevnikom ispred podataka.
pub struct Bank {
    pub cells: Vec<u32>,
    /// Prostor za dnevnik, uvek iste veličine; stari zapisi se pregaze.
    pub log: Vec<u32>,
    /// Broj kruga, od 1. Zapis iz ranijeg kruga više ne važi.
    pub round: u32,
    /// Dokle je dnevnik popunjen. Samo u memoriji; na disku ga nema.
    pub used: usize,
    pub power: Power,
}

impl Bank {
    /// Prenos. Pozivalac je proverio da na računu ima dovoljno.
    pub fn transfer(&mut self, from: usize, to: usize, sum: u32) -> Done {
        if self.used + RECORD > self.log.len() {
            self.checkpoint()?;
        }
        let new = (self.cells[from] - sum, self.cells[to] + sum);
        let body = [from as u32, new.0, to as u32, new.1];
        let check = checksum(self.round, &body);
        for word in body.into_iter().chain([check]) {
            self.power.step()?;
            self.log[self.used] = word;
            self.used += 1;
        }
        // Zapis je ceo: prenos važi, ma šta se dalje desilo.
        self.apply(&body)
    }

    /// Upisuje nove iznose. Ponovljeno daje isto stanje.
    fn apply(&mut self, body: &[u32]) -> Done {
        for pair in body.chunks_exact(2) {
            self.power.step()?;
            self.cells[pair[0] as usize] = pair[1];
        }
        Ok(())
    }

    /// Prvo što program uradi posle pada, pre ijednog novog prenosa.
    pub fn recover(&mut self) -> Done {
        for record in self.log.clone().chunks_exact(RECORD) {
            let (body, check) = record.split_at(RECORD - 1);
            if check != [checksum(self.round, body)] {
                // Nedovršen ili star zapis: tu je kraj dnevnika.
                break;
            }
            self.apply(body)?;
        }
        self.checkpoint()
    }

    /// Svi zapisi su već u podacima, pa dnevnik kreće ispočetka. Jedan
    /// upis odjednom poništi sve stare zapise.
    pub fn checkpoint(&mut self) -> Done {
        self.power.step()?;
        self.round += 1;
        self.used = 0;
        Ok(())
    }
}
