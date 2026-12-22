use std::ops::{Deref, DerefMut};

/// Običan račun. Ne zna da iznad njega postoji štedni.
#[derive(Debug, Default)]
pub struct Account {
    balance: u32,
    bills: u32,
}

impl Account {
    pub fn balance(&self) -> u32 {
        self.balance
    }

    pub fn bills(&self) -> u32 {
        self.bills
    }

    pub fn deposit(&mut self, amount: u32) -> bool {
        self.balance += amount;
        true
    }

    /// Vraća `false` i ne dira ništa kad nema dovoljno novca.
    pub fn withdraw(&mut self, amount: u32) -> bool {
        if amount > self.balance {
            return false;
        }
        self.balance -= amount;
        true
    }

    /// Plaćanje računa je podizanje novca koje se još i broji.
    pub fn pay_bill(&mut self, amount: u32) -> bool {
        let paid = self.withdraw(amount);
        self.bills += u32::from(paid);
        paid
    }
}

/// Štedni račun: na njemu uvek mora da ostane bar `floor`.
pub struct Savings {
    account: Account,
    floor: u32,
}

/// Sve što ume Account sada ume i Savings. To je i zamka.
impl Deref for Savings {
    type Target = Account;

    fn deref(&self) -> &Account {
        &self.account
    }
}

impl DerefMut for Savings {
    fn deref_mut(&mut self) -> &mut Account {
        &mut self.account
    }
}

impl Savings {
    pub fn new(balance: u32, floor: u32) -> Savings {
        let mut account = Account::default();
        account.deposit(balance);
        Savings { account, floor }
    }

    /// Trebalo bi da zameni podizanje iz običnog računa.
    pub fn withdraw(&mut self, amount: u32) -> bool {
        // saturating_sub: stanje je možda već ispod minimuma.
        let spare = self.balance().saturating_sub(self.floor);
        amount <= spare && self.account.withdraw(amount)
    }
}

pub enum Op {
    Deposit(u32),
    Withdraw(u32),
    PayBill(u32),
}

/// Jedan zahtev; kaže da li je prošao.
pub fn apply(savings: &mut Savings, op: &Op) -> bool {
    match *op {
        Op::Deposit(amount) => savings.deposit(amount),
        Op::Withdraw(amount) => savings.withdraw(amount),
        Op::PayBill(amount) => savings.pay_bill(amount),
    }
}
