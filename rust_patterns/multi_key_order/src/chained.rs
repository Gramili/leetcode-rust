use std::cmp::Ordering;

/// Prijava kvara. Tip ne kaže ništa o redosledu.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Ticket {
    pub name: String,
    pub priority: u8,
    pub day: u8,
}

/// Koja prijava ide prva: hitnija, pa starija, pa po nazivu.
pub fn by_urgency(a: &Ticket, b: &Ticket) -> Ordering {
    // Samo ovde su strane zamenjene, pa veća hitnost ide ispred.
    let urgency = b.priority.cmp(&a.priority);
    // Sledeće pitanje se postavlja tek kad je prethodno nerešeno.
    urgency
        .then_with(|| a.day.cmp(&b.day))
        .then_with(|| a.name.cmp(&b.name))
}

/// Ređa prijave po pravilu koje ima svoje ime.
pub fn order(tickets: &mut [Ticket]) {
    tickets.sort_by(by_urgency);
}
