/// Ono što svaki račun ume, bez obzira na vrstu.
pub trait Ledger {
    fn balance(&self) -> u32;
    fn deposit(&mut self, amount: u32) -> bool;
    fn withdraw(&mut self, amount: u32) -> bool;
    fn count_bill(&mut self);

    /// Napisano jednom. Podizanje je ono koje ima stvarni tip.
    fn pay_bill(&mut self, amount: u32) -> bool {
        let paid = self.withdraw(amount);
        if paid {
            self.count_bill();
        }
        paid
    }
}

/// Običan račun.
#[derive(Debug, Default)]
pub struct Account {
    balance: u32,
    pub bills: u32,
}

impl Ledger for Account {
    fn balance(&self) -> u32 {
        self.balance
    }

    fn deposit(&mut self, amount: u32) -> bool {
        self.balance += amount;
        true
    }

    fn withdraw(&mut self, amount: u32) -> bool {
        if amount > self.balance {
            return false;
        }
        self.balance -= amount;
        true
    }

    fn count_bill(&mut self) {
        self.bills += 1;
    }
}

/// Štedni račun: na njemu uvek mora da ostane bar `floor`.
pub struct Savings {
    account: Account,
    floor: u32,
}

impl Savings {
    pub fn new(balance: u32, floor: u32) -> Savings {
        let mut account = Account::default();
        account.deposit(balance);
        Savings { account, floor }
    }
}

impl Ledger for Savings {
    fn balance(&self) -> u32 {
        self.account.balance()
    }

    fn deposit(&mut self, amount: u32) -> bool {
        self.account.deposit(amount)
    }

    fn withdraw(&mut self, amount: u32) -> bool {
        // Jedino mesto na kome piše pravilo o minimumu.
        let spare = self.balance().saturating_sub(self.floor);
        amount <= spare && self.account.withdraw(amount)
    }

    fn count_bill(&mut self) {
        self.account.count_bill();
    }
}

pub enum Op {
    Deposit(u32),
    Withdraw(u32),
    PayBill(u32),
}

/// Jedan zahtev, nad bilo kojom vrstom računa.
pub fn apply(ledger: &mut impl Ledger, op: &Op) -> bool {
    match *op {
        Op::Deposit(amount) => ledger.deposit(amount),
        Op::Withdraw(amount) => ledger.withdraw(amount),
        Op::PayBill(amount) => ledger.pay_bill(amount),
    }
}
