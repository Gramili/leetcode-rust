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
    // Dve različite brave, ili nijedna: istu nit ne sme da traži dvaput.
    if from == to {
        return Reply::Done;
    }
    // Redosled zavisi od brojeva računa, a ne od smera prenosa.
    let mut low = bank[from.min(to)].lock().unwrap();
    let mut high = bank[from.max(to)].lock().unwrap();
    // Tek kad su obe zaključane, vraća se značenje: ko daje, ko prima.
    let (source, target) = if from < to {
        (&mut *low, &mut *high)
    } else {
        (&mut *high, &mut *low)
    };
    if *source < amount {
        return Reply::Short;
    }
    *source -= amount;
    *target += amount;
    Reply::Done
}
