/// Promena stanja na računu, u dinarima.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Change {
    In(u32),
    Out(u32),
}

/// Stanje posle svih promena, redom kojim su stigle.
pub fn settle(start: u32, changes: &[Change]) -> u32 {
    let mut balance = start;
    for change in changes {
        match *change {
            // Ispravno samo dok zbir staje u u32.
            Change::In(amount) => balance += amount,
            // Ispravno samo dok na računu ima dovoljno.
            Change::Out(amount) => balance -= amount,
        }
    }
    balance
}
