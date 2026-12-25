/// Koordinator je pao. Njegova memorija je nestala; banke rade i dalje.
#[derive(Debug, PartialEq)]
pub struct Crash;

/// Struja koordinatora: nestane na zadatom mestu, jednom.
#[derive(Default)]
pub struct Power {
    /// Koliko mesta prođe pre pada; `None` znači da pada nema.
    pub left: Option<u32>,
}

impl Power {
    /// Zove se na svakom mestu na kom pad može nešto da ostavi na pola.
    pub fn step(&mut self) -> Result<(), Crash> {
        match self.left {
            Some(0) => {
                // Posle ponovnog pokretanja struje opet ima.
                self.left = None;
                Err(Crash)
            }
            Some(n) => {
                self.left = Some(n - 1);
                Ok(())
            }
            None => Ok(()),
        }
    }
}

/// Račun u jednoj banci. Sve što je ovde, banka drži na disku.
pub struct Account {
    pub balance: u32,
    /// Najviše koliko sme da stoji na računu.
    pub max: u32,
    /// Obećana izmena. Dok stoji, račun je zaključan.
    pub promised: Option<i32>,
}

impl Account {
    /// Prva faza. „Da“ je obećanje, pa od tada niko drugi ne menja račun.
    pub fn prepare(&mut self, change: i32) -> bool {
        let after = self.balance.checked_add_signed(change);
        let yes = after.is_some_and(|b| b <= self.max);
        if !yes || self.promised.is_some() {
            return false;
        }
        self.promised = Some(change);
        true
    }

    /// Druga faza: obećanje se izvrši ili poništi. Bez obećanja ne radi
    /// ništa, pa sme da se ponovi.
    pub fn finish(&mut self, commit: bool) {
        let Some(change) = self.promised.take() else {
            return;
        };
        if commit {
            self.balance = self.balance.saturating_add_signed(change);
        }
    }
}

/// Koordinator. Odluku drži samo u memoriji, kao lokalnu promenljivu.
pub struct Transfer {
    pub from: Account,
    pub to: Account,
    pub power: Power,
}

impl Transfer {
    pub fn run(&mut self, amount: i32) -> Result<bool, Crash> {
        let from = self.from.prepare(-amount);
        self.power.step()?;
        let to = self.to.prepare(amount);
        self.power.step()?;
        // Pad posle ovog reda: šta je odlučeno, ne zna više niko.
        let commit = from && to;
        self.power.step()?;
        self.from.finish(commit);
        self.power.step()?;
        self.to.finish(commit);
        Ok(commit)
    }
}
