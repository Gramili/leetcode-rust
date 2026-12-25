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

/// Banka čiji su računi brojevi na disku, jedan do drugog.
pub struct Bank {
    pub cells: Vec<u32>,
    pub power: Power,
}

impl Bank {
    /// Prenos. Pozivalac je proverio da na računu ima dovoljno.
    pub fn transfer(&mut self, from: usize, to: usize, sum: u32) -> Done {
        // Novi iznosi postoje samo ovde, u memoriji.
        let (left, right) = (self.cells[from] - sum, self.cells[to] + sum);
        let new = [(from, left), (to, right)];
        for (at, value) in new {
            // Pad u drugom krugu: jedan račun je nov, a drugi star.
            self.power.step()?;
            self.cells[at] = value;
        }
        Ok(())
    }
}
