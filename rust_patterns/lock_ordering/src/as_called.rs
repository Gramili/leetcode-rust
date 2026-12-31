use std::sync::Mutex;

#[derive(Debug, PartialEq)]
pub enum Reply {
    Done,
    Short,
}

/// Računi po broju, svaki sa svojom bravom.
pub type Bank = [Mutex<i64>];

/// Prenos između dva računa.
pub fn transfer(bank: &Bank, from: usize, to: usize, amount: i64) -> Reply {
    // Redosled brava određuje pozivalac: prvo ko daje, pa ko prima.
    let mut source = bank[from].lock().unwrap();
    // Prva brava se drži dok se čeka druga.
    let mut target = bank[to].lock().unwrap();
    if *source < amount {
        return Reply::Short;
    }
    *source -= amount;
    *target += amount;
    Reply::Done
}
