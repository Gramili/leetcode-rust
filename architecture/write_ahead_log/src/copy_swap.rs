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

/// Banka sa dva primerka svih računa. Važi onaj na koji pokazuje
/// `current`, i to je jedan jedini broj na disku.
pub struct Bank {
    pub copies: [Vec<u32>; 2],
    pub current: usize,
    pub power: Power,
}

impl Bank {
    pub fn cells(&self) -> &[u32] {
        &self.copies[self.current]
    }

    /// Prenos. Pozivalac je proverio da na računu ima dovoljno.
    pub fn transfer(&mut self, from: usize, to: usize, sum: u32) -> Done {
        let mut new = self.cells().to_vec();
        new[from] -= sum;
        new[to] += sum;
        let other = 1 - self.current;
        for (at, value) in new.into_iter().enumerate() {
            // Pad ovde kvari samo primerak koji ne važi.
            self.power.step()?;
            self.copies[other][at] = value;
        }
        // Jedan upis, pa ne može da ostane na pola.
        self.power.step()?;
        self.current = other;
        Ok(())
    }
}
