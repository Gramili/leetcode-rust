use std::sync::Mutex;

#[derive(Debug, PartialEq)]
pub enum Reply {
    Done,
    Short,
}

/// Računi po broju, svi iza jedne brave.
pub type Bank = Mutex<Vec<i64>>;

/// Prenos između dva računa.
pub fn transfer(bank: &Bank, from: usize, to: usize, amount: i64) -> Reply {
    // Druge brave nema, pa nema ni redosleda koji bi se pogrešio.
    let mut accounts = bank.lock().unwrap();
    if accounts[from] < amount {
        return Reply::Short;
    }
    accounts[from] -= amount;
    accounts[to] += amount;
    Reply::Done
}
