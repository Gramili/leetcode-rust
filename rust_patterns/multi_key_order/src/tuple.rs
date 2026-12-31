use std::cmp::Reverse;

/// Prijava kvara. Tip ne kaže ništa o redosledu.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Ticket {
    pub name: String,
    pub priority: u8,
    pub day: u8,
}

/// Ređa prijave po ključu koji se pravi od svake.
pub fn order(tickets: &mut [Ticket]) {
    // Torka se poredi član po član, sleva nadesno. Ključ ne sme da
    // pozajmi naziv iz prijave, pa mora da ga kopira.
    tickets.sort_by_key(|t| (Reverse(t.priority), t.day, t.name.clone()));
}
