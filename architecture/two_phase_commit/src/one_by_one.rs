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

/// Račun u jednoj banci. Svaka banka ima svoju bazu.
pub struct Account {
    pub balance: u32,
    /// Najviše koliko sme da stoji na računu.
    pub max: u32,
}

impl Account {
    /// Stanje posle izmene, ako je izmena dozvoljena.
    pub fn after(&self, change: i32) -> Option<u32> {
        let after = self.balance.checked_add_signed(change);
        after.filter(|b| *b <= self.max)
    }

    /// Izmena u jednoj banci, u njenoj transakciji.
    pub fn change(&mut self, change: i32) -> bool {
        let after = self.after(change);
        self.balance = after.unwrap_or(self.balance);
        after.is_some()
    }
}

pub struct Transfer {
    pub from: Account,
    pub to: Account,
    pub power: Power,
}

impl Transfer {
    /// Prvo pita obe banke, pa menja jednu, pa drugu.
    pub fn run(&mut self, amount: i32) -> Result<bool, Crash> {
        let from = self.from.after(-amount).is_some();
        self.power.step()?;
        let to = self.to.after(amount).is_some();
        self.power.step()?;
        let yes = from && to;
        self.power.step()?;
        if !yes {
            return Ok(false);
        }
        self.from.change(-amount);
        // Pad ovde: novac je skinut, a nije nigde uplaćen.
        self.power.step()?;
        // Od pitanja je prošlo vremena, pa i ovo može da bude odbijeno.
        Ok(self.to.change(amount))
    }
}
