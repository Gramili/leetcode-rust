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
    /// Kom prenosu pripada, i obećana izmena. Dok stoji, zaključano je.
    pub promised: Option<(u32, i32)>,
}

impl Account {
    /// Prva faza. „Da“ je obećanje, pa od tada niko drugi ne menja račun.
    pub fn prepare(&mut self, id: u32, change: i32) -> bool {
        let after = self.balance.checked_add_signed(change);
        let yes = after.is_some_and(|b| b <= self.max);
        if !yes || self.promised.is_some() {
            return false;
        }
        self.promised = Some((id, change));
        true
    }

    /// Druga faza: obećanje se izvrši ili poništi. Bez obećanja ne radi
    /// ništa, pa sme da se ponovi.
    pub fn finish(&mut self, commit: bool) {
        let Some((_, change)) = self.promised.take() else {
            return;
        };
        if commit {
            self.balance = self.balance.saturating_add_signed(change);
        }
    }
}

/// Koordinator sa zapisom na disku.
pub struct Transfer {
    pub from: Account,
    pub to: Account,
    /// Brojevi prenosa za koje je odlučeno „potvrdi“. Preživi pad.
    pub record: Vec<u32>,
    pub power: Power,
}

impl Transfer {
    pub fn run(&mut self, id: u32, amount: i32) -> Result<bool, Crash> {
        let from = self.from.prepare(id, -amount);
        self.power.step()?;
        let to = self.to.prepare(id, amount);
        self.power.step()?;
        let commit = from && to;
        if commit {
            // Ovim redom prenos postaje konačan, pre ijedne izmene.
            self.record.push(id);
        }
        self.power.step()?;
        self.from.finish(commit);
        self.power.step()?;
        self.to.finish(commit);
        Ok(commit)
    }

    /// Posle pada: svaka banka koja čeka dobija odluku iz zapisa.
    pub fn recover(&mut self) {
        for account in [&mut self.from, &mut self.to] {
            if let Some((id, _)) = account.promised {
                // Nema zapisa znači da nijedna izmena nije počela,
                // pa je poništavanje bezbedno.
                account.finish(self.record.contains(&id));
            }
        }
    }
}
