/// Promena stanja na računu, u dinarima.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Change {
    In(u32),
    Out(u32),
}

/// Stanje na kraju i redni brojevi promena koje nisu mogle da prođu.
pub fn settle(start: u32, changes: &[Change]) -> (u32, Vec<usize>) {
    let mut balance = start;
    let mut refused = Vec::new();
    for (i, change) in changes.iter().enumerate() {
        let next = match *change {
            Change::In(amount) => balance.checked_add(amount),
            Change::Out(amount) => balance.checked_sub(amount),
        };
        match next {
            // Promena prođe cela.
            Some(value) => balance = value,
            // Ili nikako: stanje ostaje kakvo je bilo.
            None => refused.push(i),
        }
    }
    (balance, refused)
}
