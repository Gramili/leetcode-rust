/// Promena stanja na računu, u dinarima.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Change {
    In(u32),
    Out(u32),
}

/// Stanje posle svih promena; na granici tipa stane.
pub fn settle(start: u32, changes: &[Change]) -> u32 {
    let mut balance = start;
    for change in changes {
        balance = match *change {
            // Preko najvećeg u32 ne ide, višak nestane.
            Change::In(amount) => balance.saturating_add(amount),
            // Ispod nule ne ide, manjak nestane.
            Change::Out(amount) => balance.saturating_sub(amount),
        };
    }
    balance
}
